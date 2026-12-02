/**
 * Cached Server-Side Rendering (SSR) SEO & Content Extractors for Test Pages.
 * Renders passage titles, question types, transcript excerpts, writing prompts,
 * and speaking topics cleanly into pre-hydration HTML containers and JSON-LD schema
 * without altering interactive client exam layouts.
 */

const SSR_CACHE_TTL = 30 * 60 * 1000;
const SSR_CACHE_MAX = 600;
const _ssrCache = new Map();

function getCached(key) {
  const hit = _ssrCache.get(key);
  if (hit && Date.now() - hit.ts < SSR_CACHE_TTL) return hit.val;
  if (hit) _ssrCache.delete(key);
  return null;
}

function setCached(key, val) {
  if (_ssrCache.size >= SSR_CACHE_MAX) {
    const firstKey = _ssrCache.keys().next().value;
    _ssrCache.delete(firstKey);
  }
  _ssrCache.set(key, { val, ts: Date.now() });
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function stripTags(str) {
  return String(str || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function truncate(str, maxLen) {
  const clean = stripTags(str);
  if (clean.length <= maxLen) return clean;
  return clean.slice(0, maxLen - 1).trimEnd() + "…";
}

function formatQuestionType(rawType) {
  if (!rawType) return "";
  return String(rawType)
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, c => c.toUpperCase())
    .trim();
}

function buildBookTestQuery(bookParam, testNo, isGT) {
  const bookNum = Number(String(bookParam || "").replace(/\D/g, "")) || 21;
  if (isGT) {
    return {
      $or: [
        { book: `gt-${bookNum}`, testNo },
        { book: `gt${bookNum}`, testNo },
        { book: `GT-${bookNum}`, testNo },
        { book: bookParam, testNo },
        { book: bookNum, testNo, testType: "GT" },
        { book: bookNum, testNo, isGeneralTraining: true },
        { bookNumber: bookNum, testNumber: testNo, testType: "GT" }
      ]
    };
  }
  return {
    $or: [
      { book: bookNum, testNo, testType: { $ne: "GT" } },
      { book: String(bookNum), testNo: String(testNo), testType: { $ne: "GT" } },
      { bookNumber: bookNum, testNumber: testNo, testType: { $ne: "GT" } }
    ]
  };
}

/**
 * Extracts Cambridge / Recent Reading V2 passage titles, excerpts & question types for SSR.
 */
async function getReadingV2SsrSeo(db, bookParam, testNoRaw, isGT) {
  const testNo = Number(testNoRaw);
  if (!db || !bookParam || !testNo) return null;
  const cacheKey = `r_ssr_${bookParam}_${testNo}_${isGT ? "gt" : "ac"}`;
  const cached = getCached(cacheKey);
  if (cached !== null) return cached;

  try {
    const doc = await db.collection("cambridge_reading_v2").findOne(
      buildBookTestQuery(bookParam, testNo, isGT),
      { projection: { title: 1, "passages.part": 1, "passages.title": 1, "passages.paragraphs": 1, "questionGroups.part": 1, "questionGroups.type": 1, "questionGroups.title": 1 } }
    );
    if (!doc) {
      setCached(cacheKey, false);
      return null;
    }

    const passages = Array.isArray(doc.passages)
      ? [...doc.passages].sort((a, b) => Number(a.part || 0) - Number(b.part || 0))
      : [];
    const groups = Array.isArray(doc.questionGroups) ? doc.questionGroups : [];
    const uniqueTypes = [...new Set(groups.map(g => formatQuestionType(g.type)).filter(Boolean))];
    const passageTitles = passages.map(p => stripTags(p.title)).filter(Boolean);

    const passagesHtml = passages.map((p, idx) => {
      const pTitle = escapeHtml(stripTags(p.title) || `Reading Passage ${p.part || idx + 1}`);
      const firstPara = Array.isArray(p.paragraphs) && p.paragraphs.length ? truncate(p.paragraphs[0], 260) : "";
      const secondPara = Array.isArray(p.paragraphs) && p.paragraphs.length > 1 ? truncate(p.paragraphs[1], 180) : "";
      const snippet = escapeHtml([firstPara, secondPara].filter(Boolean).join(" "));
      return `<article style="margin-bottom:14px;">` +
        `<h2 style="font-size:15px;font-weight:700;color:#0b2b52;margin:0 0 4px;">Passage ${p.part || idx + 1}: ${pTitle}</h2>` +
        (snippet ? `<p style="margin:0;color:#475569;font-size:13.5px;line-height:1.55;">${snippet}</p>` : "") +
        `</article>`;
    }).join("");

    const typesLine = uniqueTypes.length
      ? `<p style="margin:10px 0 0;font-size:13px;color:#334155;"><strong>Question Types:</strong> ${escapeHtml(uniqueTypes.join(", "))} • Complete with Answers &amp; Evidence Explanations.</p>`
      : "";

    const ssrHtml = `<section class="ssr-reading-overview" aria-label="Reading Test Passages Overview" style="margin-top:20px;padding:18px 22px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;text-align:left;">` +
      passagesHtml + typesLine +
      `</section>`;

    const schemaParts = passages.map((p, idx) => ({
      "@type": "CreativeWork",
      position: idx + 1,
      name: stripTags(p.title) || `Passage ${idx + 1}`,
      text: Array.isArray(p.paragraphs) && p.paragraphs[0] ? truncate(p.paragraphs[0], 200) : undefined
    }));

    const titleSummary = passageTitles.slice(0, 3).join(", ");
    const out = { ssrHtml, passageTitles, titleSummary, uniqueTypes, schemaParts };
    setCached(cacheKey, out);
    return out;
  } catch (e) {
    return null;
  }
}

/**
 * Extracts Cambridge / Recent Listening V2 part summaries, question types & transcript excerpts for SSR.
 */
async function getListeningV2SsrSeo(db, bookParam, testNoRaw, isGT) {
  const testNo = Number(testNoRaw);
  if (!db || !bookParam || !testNo) return null;
  const cacheKey = `l_ssr_${bookParam}_${testNo}_${isGT ? "gt" : "ac"}`;
  const cached = getCached(cacheKey);
  if (cached !== null) return cached;

  try {
    let doc = await db.collection("cambridge_listening_v2").findOne(
      buildBookTestQuery(bookParam, testNo, isGT),
      { projection: { title: 1, transcripts: 1, "questionGroups.part": 1, "questionGroups.type": 1, "questionGroups.title": 1, "questionGroups.instruction": 1 } }
    );
    if (!doc && isGT) {
      const bookNum = Number(String(bookParam).replace(/\D/g, "")) || 21;
      doc = await db.collection("cambridge_listening_v2").findOne(
        buildBookTestQuery(bookNum, testNo, false),
        { projection: { title: 1, transcripts: 1, "questionGroups.part": 1, "questionGroups.type": 1, "questionGroups.title": 1, "questionGroups.instruction": 1 } }
      );
    }
    if (!doc) {
      setCached(cacheKey, false);
      return null;
    }

    const groups = Array.isArray(doc.questionGroups) ? doc.questionGroups : [];
    const uniqueTypes = [...new Set(groups.map(g => formatQuestionType(g.type)).filter(Boolean))];
    const transcripts = doc.transcripts || {};
    const parts = [1, 2, 3, 4];

    const partsHtml = parts.map(pNum => {
      const pGroups = groups.filter(g => Number(g.part) === pNum);
      const instr = pGroups.map(g => stripTags(g.instruction || g.title)).filter(Boolean).slice(0, 2).join(" — ");
      const rawT = Array.isArray(transcripts) ? transcripts[pNum - 1] : (transcripts[String(pNum)] || transcripts[pNum] || "");
      const tExcerpt = rawT ? truncate(String(rawT).replace(/^Part\s*\d+\s*/i, ""), 240) : "";
      if (!instr && !tExcerpt) return "";
      return `<article style="margin-bottom:14px;">` +
        `<h2 style="font-size:15px;font-weight:700;color:#0b2b52;margin:0 0 4px;">Listening Part ${pNum}${instr ? ": " + escapeHtml(truncate(instr, 95)) : ""}</h2>` +
        (tExcerpt ? `<p style="margin:0;color:#475569;font-size:13.5px;line-height:1.55;"><strong>Audio Script Preview:</strong> ${escapeHtml(tExcerpt)}</p>` : "") +
        `</article>`;
    }).filter(Boolean).join("");

    if (!partsHtml) {
      setCached(cacheKey, false);
      return null;
    }

    const typesLine = uniqueTypes.length
      ? `<p style="margin:10px 0 0;font-size:13px;color:#334155;"><strong>Question Types:</strong> ${escapeHtml(uniqueTypes.join(", "))} • Full Audio, Transcripts &amp; Answer Explanations.</p>`
      : "";

    const ssrHtml = `<section class="ssr-listening-overview" aria-label="Listening Parts and Transcript Overview" style="margin-top:20px;padding:18px 22px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;text-align:left;">` +
      partsHtml + typesLine +
      `</section>`;

    const schemaParts = parts.map(pNum => {
      const rawT = Array.isArray(transcripts) ? transcripts[pNum - 1] : (transcripts[String(pNum)] || transcripts[pNum] || "");
      const excerpt = rawT ? truncate(String(rawT), 180) : "";
      return excerpt ? { "@type": "CreativeWork", position: pNum, name: `Listening Part ${pNum} Transcript`, text: excerpt } : null;
    }).filter(Boolean);

    const out = { ssrHtml, uniqueTypes, schemaParts };
    setCached(cacheKey, out);
    return out;
  } catch (e) {
    return null;
  }
}

/**
 * Extracts Cambridge / GT / Recent Writing Task 1 & Task 2 prompts for SSR injection into #info-panel-1 and #info-panel-2.
 */
async function getWritingSsrSeo(db, bookParam, testNoRaw, isGT) {
  const testNo = Number(testNoRaw);
  if (!db || !bookParam || !testNo) return null;
  const cacheKey = `w_ssr_${bookParam}_${testNo}_${isGT ? "gt" : "ac"}`;
  const cached = getCached(cacheKey);
  if (cached !== null) return cached;

  try {
    const doc = await db.collection("cambridgewritings").findOne(
      buildBookTestQuery(bookParam, testNo, isGT),
      { projection: { title: 1, "writing.questions": 1 } }
    );
    const questions = doc && doc.writing && Array.isArray(doc.writing.questions) ? doc.writing.questions : [];
    if (!questions.length) {
      setCached(cacheKey, false);
      return null;
    }

    const q1 = questions.find(q => Number(q.part) === 1);
    const q2 = questions.find(q => Number(q.part) === 2);
    const task1Text = q1 && q1.question ? stripTags(q1.question) : "";
    const task2Text = q2 && q2.question ? stripTags(q2.question) : "";

    const task1Html = task1Text
      ? `<div class="ssr-writing-overview" style="padding:12px 4px;color:#334155;font-size:14.5px;line-height:1.65;"><h2 style="font-size:15px;font-weight:700;color:#0b2b52;margin:0 0 8px;">Writing Task 1 Prompt</h2><p style="margin:0;">${escapeHtml(task1Text)}</p></div>`
      : "";
    const task2Html = task2Text
      ? `<div class="ssr-writing-overview" style="padding:12px 4px;color:#334155;font-size:14.5px;line-height:1.65;"><h2 style="font-size:15px;font-weight:700;color:#0b2b52;margin:0 0 8px;">Writing Task 2 Essay Prompt</h2><p style="margin:0;">${escapeHtml(task2Text)}</p></div>`
      : "";

    const schemaParts = [];
    if (task1Text) schemaParts.push({ "@type": "CreativeWork", position: 1, name: "Writing Task 1 Prompt", text: truncate(task1Text, 220) });
    if (task2Text) schemaParts.push({ "@type": "CreativeWork", position: 2, name: "Writing Task 2 Essay Prompt", text: truncate(task2Text, 220) });

    const topicSnippet = truncate(task2Text || task1Text, 110);
    const out = { task1Html, task2Html, schemaParts, topicSnippet };
    setCached(cacheKey, out);
    return out;
  } catch (e) {
    return null;
  }
}

/**
 * Extracts Speaking Mock Test Part 1, Part 2 Cue Card & Part 3 prompts for SSR pre-exam overview & schema.
 */
function getSpeakingSsrSeo(speakingTestsList, sIdRaw) {
  const sId = Number(sIdRaw);
  if (!Array.isArray(speakingTestsList) || !sId) return null;
  const st = speakingTestsList.find(item => Number(item.id) === sId);
  if (!st) return null;

  const p1Topic = stripTags(st.part1 && st.part1.topic);
  const p1Qs = Array.isArray(st.part1 && st.part1.questions) ? st.part1.questions.map(stripTags).filter(Boolean) : [];
  const p2Cue = stripTags(st.part2 && st.part2.topic);
  const p2Bullets = Array.isArray(st.part2 && st.part2.cueCard) ? st.part2.cueCard.map(stripTags).filter(Boolean) : [];
  const p3Topic = stripTags(st.part3 && st.part3.topic);
  const p3Qs = Array.isArray(st.part3 && st.part3.questions) ? st.part3.questions.map(stripTags).filter(Boolean) : [];

  const ssrHtml = `<details id="ssrSpeakingOverview" style="margin-top:22px;text-align:left;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px 16px;">` +
    `<summary style="cursor:pointer;font-weight:700;font-size:13.5px;color:#0b2b52;">View Speaking Topics &amp; Cue Card Outline (${escapeHtml(p1Topic || "Part 1–3")})</summary>` +
    `<div style="margin-top:12px;font-size:13.5px;line-height:1.6;color:#334155;">` +
    (p1Topic ? `<h2 style="font-size:14px;font-weight:700;color:#0b2b52;margin:6px 0 4px;">Part 1: ${escapeHtml(p1Topic)}</h2>` : "") +
    (p1Qs.length ? `<ul style="margin:0 0 10px 18px;">${p1Qs.map(q => `<li>${escapeHtml(q)}</li>`).join("")}</ul>` : "") +
    (p2Cue ? `<h2 style="font-size:14px;font-weight:700;color:#0b2b52;margin:8px 0 4px;">Part 2 Cue Card: ${escapeHtml(p2Cue)}</h2>` : "") +
    (p2Bullets.length ? `<ul style="margin:0 0 10px 18px;">${p2Bullets.map(b => `<li>${escapeHtml(b)}</li>`).join("")}</ul>` : "") +
    (p3Topic ? `<h2 style="font-size:14px;font-weight:700;color:#0b2b52;margin:8px 0 4px;">Part 3 Discussion: ${escapeHtml(p3Topic)}</h2>` : "") +
    (p3Qs.length ? `<ul style="margin:0 0 0 18px;">${p3Qs.map(q => `<li>${escapeHtml(q)}</li>`).join("")}</ul>` : "") +
    `</div></details>`;

  const schemaParts = [];
  if (p1Topic) schemaParts.push({ "@type": "CreativeWork", position: 1, name: `Part 1: ${p1Topic}`, text: p1Qs.slice(0, 2).join(" ") });
  if (p2Cue) schemaParts.push({ "@type": "CreativeWork", position: 2, name: `Part 2 Cue Card: ${p2Cue}`, text: p2Bullets.join("; ") });
  if (p3Topic) schemaParts.push({ "@type": "CreativeWork", position: 3, name: `Part 3: ${p3Topic}`, text: p3Qs.slice(0, 2).join(" ") });

  return {
    titleLabel: truncate(st.title || `IELTS Speaking Mock Test ${sId}`, 44),
    topicSummary: truncate([p1Topic, p2Cue].filter(Boolean).join(" — "), 105),
    ssrHtml,
    schemaParts
  };
}

module.exports = {
  truncate,
  getReadingV2SsrSeo,
  getListeningV2SsrSeo,
  getWritingSsrSeo,
  getSpeakingSsrSeo
};
