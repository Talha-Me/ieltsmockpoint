const fs = require('fs');
const path = require('path');

let cachedBlogTemplate = null;

function getBlogTemplate() {
  if (!cachedBlogTemplate || process.env.NODE_ENV !== 'production') {
    const templatePath = path.join(__dirname, '..', 'views', 'single-blog.html');
    cachedBlogTemplate = fs.readFileSync(templatePath, 'utf8');
  }
  return cachedBlogTemplate;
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

function renderBlogPage(blog) {
  const baseHtml = getBlogTemplate();

  const slug = blog.slug || '';
  const canonicalUrl = `https://ieltsmockpoint.com/blog/${encodeURIComponent(slug)}`;
  const title = blog.title || 'IELTS Guide';
  const rawMetaTitle = (blog.metaTitle || `${title} | IELTS Mockpoint`).trim();
  const metaTitle = rawMetaTitle.length > 70
    ? rawMetaTitle.replace(/\s*\|\s*IELTS Mockpoint$/i, '').slice(0, 50).replace(/\s+\S*$/, '') + ' | IELTS Mockpoint'
    : rawMetaTitle;
  const bodyText = stripHtml(blog.content);
  let metaDescription = (
    blog.metaDescription ||
    blog.excerpt ||
    (bodyText ? bodyText.slice(0, 155).replace(/\s+\S*$/, '') + '...' : '') ||
    'Read expert IELTS tips, strategies, vocabulary and band score guides on IELTS Mockpoint.'
  ).trim();
  if (metaDescription.length < 85 && bodyText) {
    metaDescription = bodyText.slice(0, 155).replace(/\s+\S*$/, '') + '...';
  }
  if (metaDescription.length > 165) {
    metaDescription = metaDescription.slice(0, 158).replace(/\s+\S*$/, '') + '...';
  }

  const keywords = Array.isArray(blog.keywords) && blog.keywords.length
    ? blog.keywords.join(', ')
    : `${title}, IELTS blog, free IELTS mock test, IELTS preparation, Cambridge IELTS tips, IELTS band 8`;

  const image = blog.thumbnail || 'https://ieltsmockpoint.com/Brandlogo.png';
  const authorName = typeof blog.author === 'string'
    ? blog.author
    : (blog.author && blog.author.name ? blog.author.name : 'IELTS Mockpoint Team');
  const category = blog.category || 'IELTS';
  const readTime = blog.readTimeMinutes ? `${blog.readTimeMinutes} min read` : '5 min read';

  let formattedDate = '';
  if (blog.createdAt) {
    const d = new Date(blog.createdAt);
    if (!isNaN(d.getTime())) {
      formattedDate = d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    }
  }

  // Schema LD+JSON
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: title,
    description: metaDescription,
    image: image,
    url: canonicalUrl,
    datePublished: blog.createdAt || undefined,
    dateModified: blog.updatedAt || blog.createdAt || undefined,
    author: {
      '@type': 'Person',
      name: authorName
    },
    publisher: {
      '@type': 'Organization',
      name: 'IELTS Mockpoint',
      url: 'https://ieltsmockpoint.com/',
      logo: {
        '@type': 'ImageObject',
        url: 'https://ieltsmockpoint.com/Brandlogo.png'
      }
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl
    },
    articleSection: category
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://ieltsmockpoint.com/' },
      { '@type': 'ListItem', position: 2, name: 'IELTS Blog', item: 'https://ieltsmockpoint.com/blog' },
      { '@type': 'ListItem', position: 3, name: title, item: canonicalUrl }
    ]
  };

  // SEO Smart Hub
  const cat = String(category).toLowerCase();
  let moduleText = 'Academic & General Training Exam';
  let targetLink = '/mocks';
  let targetLinkText = 'Take Full Free Mock Test';

  if (cat.indexOf('reading') !== -1) {
    moduleText = 'IELTS Reading (Academic & General)';
    targetLink = '/cambridge-reading';
    targetLinkText = 'Start Free IELTS Reading Practice';
  } else if (cat.indexOf('listening') !== -1) {
    moduleText = 'IELTS Listening Module';
    targetLink = '/cambridge-listening';
    targetLinkText = 'Practice Cambridge Listening Audio';
  } else if (cat.indexOf('writing') !== -1) {
    moduleText = 'IELTS Writing Task 1 & Task 2';
    targetLink = '/cambridge-writing';
    targetLinkText = 'Practice Writing Tests Online';
  } else if (cat.indexOf('speaking') !== -1) {
    moduleText = 'IELTS Speaking Fluency';
    targetLink = '/speaking';
    targetLinkText = 'Practice IELTS Speaking Mocks';
  }

  const seoSmartHubHtml = `<h3>Practice This Guide with Free IELTS Mock Tests</h3>` +
    `<p>Theory alone will not guarantee a Band 8.0+. To master <strong>${esc(title)}</strong>, you must put these exam strategies into action under genuine timed conditions. <strong>IELTS Mockpoint</strong> provides unlimited authentic Cambridge mock exams with instant band evaluation, real listening audio players, and complete reading passages.</p>` +
    `<div class="seo-badges">` +
      `<span class="seo-badge">&#10003; 100% Free Preparation</span>` +
      `<span class="seo-badge">&#10003; Real Cambridge Interface</span>` +
      `<span class="seo-badge">&#10003; Instant Band Score</span>` +
      `<span class="seo-badge">&#10003; ${esc(moduleText)}</span>` +
    `</div>` +
    `<div class="seo-hub-cta">` +
      `<a href="${targetLink}" class="btn btn-red">${targetLinkText} &rarr;</a>` +
      `<a href="/practice-hub" class="btn btn-outline">Practice by Question Type</a>` +
    `</div>`;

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
  html = html.replace(/<meta name="twitter:title" id="twTitle" content="[^"]*">/, `<meta name="twitter:title" id="twTitle" content="${esc(metaTitle)}">`);
  html = html.replace(/<meta name="twitter:description" id="twDescription" content="[^"]*">/, `<meta name="twitter:description" id="twDescription" content="${esc(metaDescription)}">`);
  html = html.replace(/<meta name="twitter:image" id="twImage" content="[^"]*">/, `<meta name="twitter:image" id="twImage" content="${esc(image)}">`);

  // Schema script tags
  html = html.replace(/<script type="application\/ld\+json" id="articleSchema"><\/script>/, `<script type="application/ld+json" id="articleSchema">${JSON.stringify(articleSchema)}</script>`);
  html = html.replace(/<script type="application\/ld\+json" id="breadcrumbSchema"><\/script>/, `<script type="application/ld+json" id="breadcrumbSchema">${JSON.stringify(breadcrumbSchema)}</script>`);

  // Hero section replacements
  html = html.replace(/<span id="crumbTitle">Article<\/span>/, `<span id="crumbTitle">${esc(title)}</span>`);
  html = html.replace(/<div class="kicker" id="categoryLabel">[^<]*<\/div>/, `<div class="kicker" id="categoryLabel">${esc(category)} &middot; Expert Guide</div>`);
  html = html.replace(/<h1 id="articleTitle">Loading article\.\.\.<\/h1>/, `<h1 id="articleTitle">${esc(title)}</h1>`);
  html = html.replace(/<p class="excerpt" id="articleExcerpt">[^<]*<\/p>/, `<p class="excerpt" id="articleExcerpt">${esc(blog.excerpt || '')}</p>`);

  const metaHtml = `<div class="meta"><span class="pill" id="categoryPill">${esc(category)}</span><span id="authorMeta">By <b>${esc(authorName)}</b></span><span id="dateMeta">${esc(formattedDate)}</span><span id="readMeta">${esc(readTime)}</span></div>`;
  html = html.replace(/<div class="meta">[\s\S]*?<\/div>/, metaHtml);

  // Article layout & content replacements
  html = html.replace(/<div id="articleLoading"[\s\S]*?<\/p>\s*<\/div>/, `<div id="articleLoading" class="loading" style="display:none;" hidden></div>`);
  html = html.replace(/<article class="reader" id="articleReader" hidden>/, `<article class="reader" id="articleReader">`);

  const coverDisplay = blog.thumbnail ? 'display:block;' : 'display:none;';
  html = html.replace(/<img id="cover" class="cover" src="" alt="">/, `<img id="cover" class="cover" src="${esc(image)}" alt="${esc(title)}" style="${coverDisplay}">`);
  const cleanBody = cleanEditorialLinks(blog.content);
  html = html.replace(/<div class="body" id="articleBody"><\/div>/, `<div class="body" id="articleBody">${cleanBody || '<p>This article does not contain any content yet.</p>'}</div>`);
  html = html.replace(/<div class="seo-smart-hub" id="seoSmartHub"><\/div>/, `<div class="seo-smart-hub" id="seoSmartHub">${seoSmartHubHtml}</div>`);

  // Inject SSR flag script in head
  const ssrFlagScript = `<script>window.__SSR_BLOG__ = true; window.__BLOG_DATA__ = ${JSON.stringify({ slug, title, category })};</script>`;
  html = html.replace('</head>', `${ssrFlagScript}\n</head>`);

  return cleanEditorialLinks(html);
}

module.exports = {
  renderBlogPage
};
