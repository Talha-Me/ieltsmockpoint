const fs = require('fs');
const path = require('path');

let cachedLessonTemplate = null;

function getLessonTemplate() {
  if (!cachedLessonTemplate || process.env.NODE_ENV !== 'production') {
    const templatePath = path.join(__dirname, '..', 'views', 'single-lesson.html');
    cachedLessonTemplate = fs.readFileSync(templatePath, 'utf8');
  }
  return cachedLessonTemplate;
}

function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stripHtml(html) {
  return String(html || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanEditorialLinks(htmlContent) {
  if (!htmlContent) return '';
  let out = htmlContent;
  // Convert internal .html links to clean canonical URLs
  out = out.replace(/href=["']\/([a-z0-9-]+)\.html(["'])/gi, 'href="/$1$2');
  // Remove hardcoded 2026 references (evergreen)
  out = out.replace(/2026\s+Recent/gi, 'Recent Actual');
  out = out.replace(/2026\s+IELTS/gi, 'IELTS');
  return out;
}

function makeSlugFromTitle(title) {
  return String(title || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function renderLessonPage(lesson, moduleParam, slugParam) {
  const baseHtml = getLessonTemplate();

  const moduleName = String(moduleParam || lesson.module || 'listening').toLowerCase();
  const moduleUpper = moduleName.toUpperCase();
  const slug = slugParam || lesson.slug || makeSlugFromTitle(lesson.title);
  const canonicalUrl = `https://ieltsmockpoint.com/learn/${encodeURIComponent(moduleName)}/${encodeURIComponent(slug)}`;

  const title = lesson.title || 'IELTS Skill Lesson';
  const rawMetaTitle = (lesson.metaTitle || `${title} – IELTS Lesson | IELTS Mockpoint`).trim();
  const metaTitle = rawMetaTitle.length > 70
    ? rawMetaTitle.replace(/\s*[–|-]\s*IELTS.*$/i, '').slice(0, 48).replace(/\s+\S*$/, '') + ' – Lesson | IELTS Mockpoint'
    : rawMetaTitle;

  const bodyText = stripHtml(lesson.content);
  let metaDescription = (
    lesson.metaDescription ||
    lesson.summary ||
    (bodyText ? bodyText.substring(0, 155).replace(/\s+\S*$/, '') + '...' : '') ||
    'Master IELTS skills with step-by-step curriculum tutorials, Band 8+ strategies, and authentic practice audio on IELTS Mockpoint.'
  ).trim();
  if (metaDescription.length < 85) {
    metaDescription = (bodyText && bodyText.length >= 85)
      ? bodyText.substring(0, 155).replace(/\s+\S*$/, '') + '...'
      : `${title}: Master IELTS ${moduleName} with step-by-step Band 8+ strategies, examples, and free practice on IELTS Mockpoint.`.slice(0, 160);
  }
  if (metaDescription.length > 165) {
    metaDescription = metaDescription.substring(0, 158).replace(/\s+\S*$/, '') + '...';
  }

  const keywords = Array.isArray(lesson.keywords) && lesson.keywords.length
    ? lesson.keywords.join(', ')
    : `${title}, IELTS ${moduleName} lesson, free IELTS ${moduleName} tips, free IELTS lessons, free IELTS mock test, IELTS practice by question type, Cambridge IELTS practice`;

  const image = lesson.thumbnail || 'https://ieltsmockpoint.com/Brandlogo.png';
  const difficulty = lesson.difficulty || 'Intermediate';
  const lessonNumber = lesson.lessonNumber || '1';
  const excerpt = lesson.summary || 'Master this exam strategy step-by-step with real exam templates.';

  const words = bodyText ? bodyText.split(/\s+/).filter(Boolean).length : 0;
  const readMinutes = Math.max(1, Math.round(words / 200));

  let formattedModified = '';
  const publishedDate = lesson.createdAt || lesson.publishedAt || '';
  const modifiedDate = lesson.updatedAt || publishedDate || '';
  if (modifiedDate) {
    const dt = new Date(modifiedDate);
    if (!isNaN(dt.getTime())) {
      formattedModified = dt.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
    }
  }

  // Schema LD+JSON
  const publisher = {
    '@type': 'Organization',
    name: 'IELTS Mockpoint',
    url: 'https://ieltsmockpoint.com/',
    logo: { '@type': 'ImageObject', url: 'https://ieltsmockpoint.com/Brandlogo.png' }
  };

  const articleSchema = {
    '@type': 'Article',
    '@id': canonicalUrl + '#article',
    headline: String(title).substring(0, 110),
    description: metaDescription,
    image: [image],
    inLanguage: 'en',
    articleSection: 'IELTS ' + moduleUpper,
    keywords: keywords,
    wordCount: words,
    timeRequired: 'PT' + readMinutes + 'M',
    isAccessibleForFree: true,
    author: { '@type': 'Organization', name: 'IELTS Mockpoint', url: 'https://ieltsmockpoint.com/' },
    publisher: publisher,
    mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl }
  };
  if (publishedDate) articleSchema.datePublished = publishedDate;
  if (modifiedDate) articleSchema.dateModified = modifiedDate;

  const courseSchema = {
    '@type': 'Course',
    name: title,
    description: metaDescription,
    provider: publisher,
    educationalLevel: difficulty,
    inLanguage: 'en',
    isAccessibleForFree: true,
    url: canonicalUrl
  };

  const graph = [articleSchema, courseSchema];

  if (lesson.audioUrl) {
    graph.push({
      '@type': 'AudioObject',
      name: `${title} - practice audio`,
      contentUrl: lesson.audioUrl,
      description: metaDescription,
      encodingFormat: 'audio/mpeg',
      inLanguage: 'en'
    });
  }

  const lessonSchemaGraph = {
    '@context': 'https://schema.org',
    '@graph': graph
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://ieltsmockpoint.com/' },
      { '@type': 'ListItem', position: 2, name: 'Skill Lessons', item: 'https://ieltsmockpoint.com/learn' },
      { '@type': 'ListItem', position: 3, name: moduleUpper, item: 'https://ieltsmockpoint.com/learn' },
      { '@type': 'ListItem', position: 4, name: title, item: canonicalUrl }
    ]
  };

  // SEO Smart Hub
  let moduleTitle = 'Academic & General Exam';
  let targetLink = '/mocks';
  let targetLinkText = 'Take Full Free Mock Test';

  if (moduleName.indexOf('reading') !== -1) {
    moduleTitle = 'IELTS Reading Question Types';
    targetLink = '/cambridge-reading';
    targetLinkText = 'Start Free Reading Practice Test';
  } else if (moduleName.indexOf('listening') !== -1) {
    moduleTitle = 'IELTS Listening Audio Sections';
    targetLink = '/cambridge-listening';
    targetLinkText = 'Practice Full Listening Audio Mock';
  } else if (moduleName.indexOf('writing') !== -1) {
    moduleTitle = 'IELTS Writing Task 1 & Task 2';
    targetLink = '/cambridge-writing';
    targetLinkText = 'Practice Cambridge Writing Tests';
  } else if (moduleName.indexOf('speaking') !== -1) {
    moduleTitle = 'IELTS Speaking Cue Cards';
    targetLink = '/speaking';
    targetLinkText = 'Practice Speaking Fluency Mocks';
  }

  const seoSmartHubHtml =
    '<h3>Practice This Lesson with Authentic Mock Tests</h3>' +
    '<p>Theoretical knowledge only turns into Band 8.0+ performance when practiced repeatedly. ' +
    'After learning <strong>' + esc(title) + '</strong>, test your speed and accuracy in our realistic exam simulator with instant band score reporting.</p>' +
    '<div class="seo-badges">' +
      '<span class="seo-badge">&#10003; 100% Free Preparation</span>' +
      '<span class="seo-badge">&#10003; ' + esc(moduleTitle) + '</span>' +
      '<span class="seo-badge">&#10003; Target ' + esc(difficulty || 'Band 7.5+') + '</span>' +
      '<span class="seo-badge">&#10003; Real Cambridge Timing</span>' +
    '</div>' +
    '<div class="seo-hub-cta">' +
      '<a href="' + targetLink + '" class="btn btn-red">' + targetLinkText + ' &rarr;</a>' +
      '<a href="/practice-hub" class="btn btn-outline">Practice by Question Type</a>' +
    '</div>' +
    '<div class="seo-more"><strong style="color:var(--navy)">Explore more free IELTS preparation:</strong>' +
      '<div class="seo-more-links">' +
        '<a href="/mocks">Free IELTS mock test</a>' +
        '<a href="/cambridge-listening">Cambridge IELTS Listening</a>' +
        '<a href="/cambridge-reading">Cambridge IELTS Reading</a>' +
        '<a href="/cambridge-writing">Cambridge IELTS Writing</a>' +
        '<a href="/speaking">IELTS Speaking mock</a>' +
        '<a href="/learn">Free IELTS lessons</a>' +
        '<a href="/band-calculator">IELTS band score calculator</a>' +
        '<a href="/faq">IELTS FAQ</a>' +
      '</div>' +
    '</div>';

  // Process Headings for TOC & Links
  let enhancedContent = cleanEditorialLinks(lesson.content || '<p>This lesson does not contain any content yet.</p>');
  if (!enhancedContent.includes('<a href=')) {
    enhancedContent += `<div class="editorial-practice-note" style="margin:24px 0;padding:16px 20px;border-left:4px solid var(--red,#e02424);background:var(--bg-light,#f9fafb);border-radius:4px;"><p style="margin:0;font-size:0.95rem;color:var(--text-dark,#1f2937);"><strong>Exam Practice Recommendation:</strong> Put this technique to the test under timed conditions with authentic passages on our <a href="/cambridge-reading" style="color:var(--red,#e02424);font-weight:600;text-decoration:underline;">Cambridge Reading Simulator</a> and targeted <a href="/reading-exercises" style="color:var(--red,#e02424);font-weight:600;text-decoration:underline;">Reading Exercises</a>.</p></div>`;
  }
  const h2Matches = [...enhancedContent.matchAll(/<h2([^>]*)>(.*?)<\/h2>/gi)];
  let tocHtml = '';

  if (h2Matches.length >= 3) {
    let tocItems = '';
    let counter = 1;
    enhancedContent = enhancedContent.replace(/<h2([^>]*)>(.*?)<\/h2>/gi, (match, attrs, headingText) => {
      const cleanText = stripHtml(headingText);
      const idMatch = attrs.match(/id=["']([^"']+)["']/i);
      const headingId = idMatch ? idMatch[1] : `section-${counter}-${makeSlugFromTitle(cleanText).substring(0, 40)}`;
      tocItems += `<li><a href="#${esc(headingId)}">${esc(cleanText)}</a></li>`;
      counter++;
      if (idMatch) return match;
      return `<h2 id="${esc(headingId)}"${attrs}>${headingText}</h2>`;
    });
    tocHtml = `<nav class="toc" id="toc" aria-label="Lesson contents"><h2>In this lesson</h2><ol>${tocItems}</ol></nav>`;
  }

  // HTML replacements
  let html = baseHtml;

  // Head replacements
  html = html.replace(/<title>.*?<\/title>/, `<title>${esc(metaTitle)}</title>`);
  html = html.replace(/<meta name="description" id="metaDescription" content="[^"]*">/, `<meta name="description" id="metaDescription" content="${esc(metaDescription)}">`);
  html = html.replace(/<meta name="keywords" id="metaKeywords" content="[^"]*">/, `<meta name="keywords" id="metaKeywords" content="${esc(keywords)}">`);
  html = html.replace(/<link rel="canonical" id="canonicalUrl" href="[^"]*">/, `<link rel="canonical" id="canonicalUrl" href="${canonicalUrl}">`);
  html = html.replace(/<meta property="og:title" id="ogTitle" content="[^"]*">/, `<meta property="og:title" id="ogTitle" content="${esc(metaTitle)}">`);
  html = html.replace(/<meta property="og:description" id="ogDescription" content="[^"]*">/, `<meta property="og:description" id="ogDescription" content="${esc(metaDescription)}">`);
  html = html.replace(/<meta property="og:url" id="ogUrl" content="[^"]*">/, `<meta property="og:url" id="ogUrl" content="${canonicalUrl}">`);
  html = html.replace(/<meta property="og:image" id="ogImage" content="[^"]*">/, `<meta property="og:image" id="ogImage" content="${esc(image)}">`);
  html = html.replace(/<meta property="og:image:alt" id="ogImageAlt" content="[^"]*">/, `<meta property="og:image:alt" id="ogImageAlt" content="${esc(title)}">`);
  html = html.replace(/<meta name="twitter:title" id="twTitle" content="[^"]*">/, `<meta name="twitter:title" id="twTitle" content="${esc(metaTitle)}">`);
  html = html.replace(/<meta name="twitter:description" id="twDescription" content="[^"]*">/, `<meta name="twitter:description" id="twDescription" content="${esc(metaDescription)}">`);
  html = html.replace(/<meta name="twitter:image" id="twImage" content="[^"]*">/, `<meta name="twitter:image" id="twImage" content="${esc(image)}">`);

  // Schema tags
  html = html.replace(/<script type="application\/ld\+json" id="lessonSchema"><\/script>/, `<script type="application/ld+json" id="lessonSchema">${JSON.stringify(lessonSchemaGraph)}</script>`);
  html = html.replace(/<script type="application\/ld\+json" id="breadcrumbSchema"><\/script>/, `<script type="application/ld+json" id="breadcrumbSchema">${JSON.stringify(breadcrumbSchema)}</script>`);

  // Hero section replacements
  html = html.replace(/<span id="crumbModule">[^<]*<\/span>/, `<span id="crumbModule">${esc(moduleUpper)}</span>`);
  html = html.replace(/<span id="crumbTitle">[^<]*<\/span>/, `<span id="crumbTitle">${esc(title)}</span>`);
  html = html.replace(/<div class="kicker" id="moduleLabel">[^<]*<\/div>/, `<div class="kicker" id="moduleLabel">${esc(moduleUpper)} &middot; Skill Lesson</div>`);
  html = html.replace(/<h1 id="lessonTitle">Loading lesson\.\.\.<\/h1>/, `<h1 id="lessonTitle">${esc(title)}</h1>`);
  html = html.replace(/<p class="excerpt" id="lessonExcerpt">[^<]*<\/p>/, `<p class="excerpt" id="lessonExcerpt">${esc(excerpt)}</p>`);

  // Meta pills
  html = html.replace(/<span class="pill" id="lessonNumberBadge">[^<]*<\/span>/, `<span class="pill" id="lessonNumberBadge">Lesson ${esc(lessonNumber)}</span>`);
  html = html.replace(/<span class="pill-diff" id="difficultyBadge">[^<]*<\/span>/, `<span class="pill-diff" id="difficultyBadge">${esc(difficulty)}</span>`);
  html = html.replace(/<span class="pill" id="modulePill">[^<]*<\/span>/, `<span class="pill" id="modulePill">${esc(moduleUpper)}</span>`);
  html = html.replace(/<span class="pill-diff" id="readTime" hidden><\/span>/, `<span class="pill-diff" id="readTime">${readMinutes} min read</span>`);
  if (formattedModified) {
    html = html.replace(/<span class="pill-diff" id="updatedBadge" hidden><\/span>/, `<span class="pill-diff" id="updatedBadge">Updated ${esc(formattedModified)}</span>`);
  }

  // Layout replacements
  html = html.replace(/<div id="lessonLoading"[\s\S]*?<\/p>\s*<\/div>/, `<div id="lessonLoading" class="loading" style="display:none;" hidden></div>`);
  html = html.replace(/<article class="reader" id="lessonReader" hidden>/, `<article class="reader" id="lessonReader">`);

  // Audio stream card
  if (lesson.audioUrl) {
    const audioCardHtml = `<div class="audio-stream-card" id="audioCard" style="display:block;">\n  <label><i class="fa fa-volume-up"></i> Attached Practice Audio Clip</label>\n  <audio id="lessonAudio" controls preload="none" src="${esc(lesson.audioUrl)}"></audio>\n</div>`;
    html = html.replace(/<div class="audio-stream-card" id="audioCard">[\s\S]*?<\/div>/, audioCardHtml);
  } else {
    const audioCardHtml = `<div class="audio-stream-card" id="audioCard" style="display:none;">\n  <label><i class="fa fa-volume-up"></i> Attached Practice Audio Clip</label>\n  <audio id="lessonAudio" controls preload="none"></audio>\n</div>`;
    html = html.replace(/<div class="audio-stream-card" id="audioCard">[\s\S]*?<\/div>/, audioCardHtml);
  }

  // Cover image
  const coverDisplay = lesson.thumbnail ? 'display:block;' : 'display:none;';
  html = html.replace(
    /<img id="cover" class="cover" src="" alt="" width="800" height="450" decoding="async">/,
    `<img id="cover" class="cover" src="${esc(image)}" alt="${esc(title)} - IELTS ${esc(moduleUpper)} lesson" width="800" height="450" decoding="async" style="${coverDisplay}">`
  );

  // TOC
  if (tocHtml) {
    html = html.replace(/<nav class="toc" id="toc" aria-label="Lesson contents" hidden><\/nav>/, tocHtml);
  }

  // Main lesson body & SEO hub
  html = html.replace(/<div class="body" id="lessonBody"><\/div>/, `<div class="body" id="lessonBody">${enhancedContent}</div>`);
  html = html.replace(/<div class="seo-smart-hub" id="seoSmartHub"><\/div>/, `<div class="seo-smart-hub" id="seoSmartHub">${seoSmartHubHtml}</div>`);

  // Inject SSR flag script in head
  const ssrFlagScript = `<script>window.__SSR_LESSON__ = true; window.__LESSON_DATA__ = ${JSON.stringify({ module: moduleName, slug, title })};</script>`;
  html = html.replace('</head>', `${ssrFlagScript}\n</head>`);

  return cleanEditorialLinks(html);
}

module.exports = {
  renderLessonPage
};
