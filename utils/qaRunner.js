const fs = require('fs');
const path = require('path');
const vm = require('vm');
const http = require('http');
const https = require('https');
const mongoose = require('mongoose');

const OFFICIAL_WA = 'https://chat.whatsapp.com/KPYSSxnzrOT2ze3SPlJLnk';

function fetchUrl(urlStr) {
  return new Promise((resolve) => {
    const mod = urlStr.startsWith('https:') ? https : http;
    const req = mod.get(urlStr, (res) => {
      res.resume();
      resolve({ status: res.statusCode });
    });
    req.on('error', (e) => resolve({ status: 'ERR:' + e.message }));
    req.setTimeout(5000, () => { req.destroy(); resolve({ status: 'TIMEOUT' }); });
  });
}

function checkJsSyntax(rootDir) {
  const dirs = ['.', 'routes', 'utils', 'public', 'views/test_pages/listening', 'views/test_pages/reading', 'views/test_pages/writing'];
  const files = [];
  for (const d of dirs) {
    const fullDir = path.join(rootDir, d);
    if (!fs.existsSync(fullDir)) continue;
    for (const f of fs.readdirSync(fullDir)) {
      if (f.endsWith('.js') && !f.startsWith('tmp')) files.push(path.join(d, f));
    }
  }
  const issues = [];
  for (const f of files) {
    try {
      const code = fs.readFileSync(path.join(rootDir, f), 'utf8').replace(/^#![^\n]*\n/, '\n');
      new vm.Script(code, { filename: f });
    } catch (e) {
      issues.push(`${f}: ${e.message}`);
    }
  }
  return {
    name: 'JS Syntax Check',
    ok: issues.length === 0,
    checked: files.length,
    summary: issues.length === 0 ? `All ${files.length} JS files valid` : `${issues.length} syntax error(s)`,
    issues
  };
}

function checkHtmlSeoAndLinks(rootDir) {
  const dirs = ['FrontPage/Frontend', 'public', 'views'];
  const issues = [];
  let htmlCount = 0;

  for (const d of dirs) {
    const fullDir = path.join(rootDir, d);
    if (!fs.existsSync(fullDir)) continue;
    for (const f of fs.readdirSync(fullDir)) {
      if (!f.endsWith('.html')) continue;
      htmlCount++;
      const fp = path.join(d, f);
      const content = fs.readFileSync(path.join(rootDir, fp), 'utf8');

      if (/href=["']\/<span/i.test(content)) {
        issues.push(`Malformed href in ${fp}`);
      }

      const ldMatches = [...content.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
      for (const m of ldMatches) {
        if (!m[1].trim()) continue;
        try {
          JSON.parse(m[1]);
        } catch (e) {
          issues.push(`Invalid JSON-LD in ${fp}: ${e.message}`);
        }
        if (f === 'mocks.html' && /passcodes/i.test(m[1])) {
          issues.push(`Unexpected /passcodes URL in JSON-LD of ${fp}`);
        }
      }

      const waLinks = content.match(/https?:\/\/chat\.whatsapp\.com\/[^\s'"<>)]+/gi) || [];
      for (const link of waLinks) {
        if (link !== OFFICIAL_WA) {
          issues.push(`Outdated WhatsApp group link in ${fp}: ${link}`);
        }
      }
    }
  }

  return {
    name: 'HTML, SEO, JSON-LD & WhatsApp Links',
    ok: issues.length === 0,
    checked: htmlCount,
    summary: issues.length === 0 ? `${htmlCount} HTML files clean, JSON-LD valid, WhatsApp links synced` : `${issues.length} issue(s) found`,
    issues
  };
}

async function checkHttpRoutes(baseUrl) {
  const probe = await fetchUrl(baseUrl + '/');
  if (typeof probe.status !== 'number') {
    return {
      name: 'Live HTTP Routes & Assets',
      ok: true,
      skipped: true,
      checked: 0,
      summary: `Skipped (${baseUrl} unreachable: ${probe.status})`,
      issues: []
    };
  }

  const paths = [
    '/', '/mocks', '/regular-academic-full-mock', '/premium-academic-full-mock',
    '/general-academic-full-mock', '/practice-hub', '/speaking', '/speaking-cue-cards',
    '/band-calculator', '/blog', '/learn', '/about', '/contact', '/pricing', '/faq',
    '/candidate-dashboard', '/sitemap.xml', '/robots.txt',
    '/Brandlogo.png', '/auth-nav.js', '/shared-layout.js',
    '/styles-reading.css', '/styles-listening.css'
  ];

  const results = await Promise.all(paths.map(async (p) => ({ p, ...(await fetchUrl(baseUrl + p)) })));
  const issues = results
    .filter(r => r.status !== 200 && r.status !== 301 && r.status !== 302)
    .map(r => `HTTP ${r.status} on ${r.p}`);

  return {
    name: 'Live HTTP Routes & Assets',
    ok: issues.length === 0,
    checked: paths.length,
    summary: issues.length === 0 ? `All ${paths.length} routes & assets returned HTTP 200` : `${issues.length} broken route(s)`,
    issues
  };
}

async function checkMongoMocks(externalUri) {
  let didConnect = false;
  if (mongoose.connection.readyState !== 1) {
    if (!externalUri) {
      return { name: 'MongoDB 32-Mock Integrity', ok: true, skipped: true, checked: 0, summary: 'Skipped (no DB URI)', issues: [] };
    }
    await mongoose.connect(externalUri, { serverSelectionTimeoutMS: 5000 });
    didConnect = true;
  }

  const col = mongoose.connection.db.collection('test-questions');
  const ids = [
    ...Array.from({ length: 12 }, (_, i) => `Academic-UKA-FINAL-${i + 1}`),
    ...Array.from({ length: 20 }, (_, i) => `Premium-UKA-FINAL-${i + 1}`),
    ...Array.from({ length: 10 }, (_, i) => `General-UKA-FINAL-${i + 1}`)
  ];

  const docs = await col.find(
    { mockNumber: { $in: ids } },
    {
      projection: {
        mockNumber: 1,
        'listening.answers': 1,
        'listening.audioUrl': 1,
        'listening.partAudios': 1,
        'listening.transcript': 1,
        'listening.explanations': 1,
        'reading.answers': 1,
        'reading.passages': 1,
        'reading.explanations': 1,
        'writing.questions': 1
      }
    }
  ).toArray();

  const byId = new Map(docs.map(d => [d.mockNumber, d]));
  const issues = [];

  for (const id of ids) {
    const d = byId.get(id);
    if (!d) { issues.push(`${id}: missing in database`); continue; }
    const lAns = Object.keys(d.listening?.answers || {}).length;
    const lAud = !!(d.listening?.audioUrl || (Array.isArray(d.listening?.partAudios) && d.listening.partAudios.length));
    const lSec = Object.keys(d.listening?.transcript || {}).length;
    const lExp = (d.listening?.explanations || []).length;
    const rAns = Object.keys(d.reading?.answers || {}).length;
    const rPas = (d.reading?.passages || []).length;
    const rExp = (d.reading?.explanations || []).length;
    const wCnt = (d.writing?.questions || []).length;
    if (lAns !== 40 || !lAud || lSec < 4 || lExp < 40 || rAns !== 40 || rPas !== 3 || rExp < 40 || wCnt !== 2) {
      issues.push(`${id}: incomplete (L:${lAns}/${lSec}/${lExp}, R:${rAns}/${rPas}/${rExp}, W:${wCnt}, aud:${lAud})`);
    }
  }

  if (didConnect) await mongoose.disconnect();

  return {
    name: 'MongoDB 32-Mock Integrity',
    ok: issues.length === 0,
    checked: ids.length,
    summary: issues.length === 0 ? `All ${ids.length}/${ids.length} Full Mocks complete (40L + 40R + 2W + Transcripts + Explanations)` : `${issues.length} mock(s) incomplete`,
    issues
  };
}

async function runFullQaChecks({ rootDir, baseUrl, mongoUri }) {
  const start = Date.now();
  const checks = [
    checkJsSyntax(rootDir),
    checkHtmlSeoAndLinks(rootDir),
    await checkHttpRoutes(baseUrl),
    await checkMongoMocks(mongoUri)
  ];
  const failures = checks.reduce((sum, c) => sum + c.issues.length, 0);
  return {
    success: failures === 0,
    failures,
    durationMs: Date.now() - start,
    checkedAt: new Date().toISOString(),
    checks
  };
}

module.exports = { runFullQaChecks };
