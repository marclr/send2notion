const TYPE_PATTERNS = {
  video: [
    'youtube.com',
    'youtu.be',
    'vimeo.com',
    'twitch.tv',
    'dailymotion.com',
    'bilibili.com'
  ],
  blog: [
    'medium.com',
    'dev.to',
    'ghost.org',
    'substack.com',
    'hashnode.dev',
    'blogger.com',
    'wordpress.com'
  ],
  news: [
    'news.ycombinator.com',
    'reuters.com',
    'theverge.com',
    'bbc.com',
    'nytimes.com',
    'elpais.com',
    ' marca.com'
  ],
  code: [
    'github.com',
    'gitlab.com',
    'bitbucket.org',
    'stackoverflow.com',
    'npmjs.com',
    'pypi.org',
    'crates.io'
  ],
  docs: [
    'readme.io',
    'readthedocs.org',
    'docs.rs',
    'developer.mozilla.org',
    'docs.python.org',
    'docs.github.com'
  ]
};

const TAG_PATTERNS = {
  'youtube.com': ['video', 'youtube'],
  'youtu.be': ['video', 'youtube'],
  'vimeo.com': ['video', 'vimeo'],
  'twitch.tv': ['video', 'twitch'],
  'medium.com': ['blog', 'medium'],
  'dev.to': ['blog', 'dev.to'],
  'ghost.org': ['blog', 'ghost'],
  'substack.com': ['newsletter', 'substack'],
  'hashnode.dev': ['blog', 'dev'],
  'github.com': ['code', 'repo', 'github'],
  'gitlab.com': ['code', 'repo', 'gitlab'],
  'bitbucket.org': ['code', 'repo', 'bitbucket'],
  'stackoverflow.com': ['Q&A', 'programming'],
  'npmjs.com': ['package', 'npm'],
  'pypi.org': ['package', 'python'],
  'crates.io': ['package', 'rust'],
  'news.ycombinator.com': ['news', 'hackernews'],
  'reddit.com': ['social', 'reddit'],
  'twitter.com': ['social', 'twitter'],
  'x.com': ['social', 'twitter'],
  'linkedin.com': ['social', 'linkedin'],
  'wikipedia.org': ['reference', 'wiki'],
  'readthedocs.org': ['docs', 'readthedocs'],
  'developer.mozilla.org': ['docs', 'mdn'],
  'docs.python.org': ['docs', 'python'],
  'medium.com/@': ['blog', 'medium', 'personal']
};

function getDomain(url) {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

function detectType(url) {
  const domain = getDomain(url);
  
  for (const [type, patterns] of Object.entries(TYPE_PATTERNS)) {
    if (patterns.some(pattern => domain.includes(pattern))) {
      return type;
    }
  }
  
  return 'article';
}

function detectTags(url) {
  const domain = getDomain(url);
  const tags = new Set();
  
  for (const [pattern, tagList] of Object.entries(TAG_PATTERNS)) {
    if (domain.includes(pattern.replace(/^www\./, ''))) {
      tagList.forEach(tag => tags.add(tag));
    }
  }
  
  if (domain.includes('news.') || domain.includes('noticia')) {
    tags.add('news');
  }
  
  if (domain.includes('.edu') || domain.includes('academic')) {
    tags.add('academic');
  }
  
  return Array.from(tags);
}

function detectSource(url) {
  const domain = getDomain(url);
  const parts = domain.split('.');
  
  if (parts.length >= 2) {
    return parts[0];
  }
  return domain;
}

function detectAll(url) {
  return {
    type: detectType(url),
    tags: detectTags(url),
    source: detectSource(url)
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { detectType, detectTags, detectSource, detectAll, getDomain };
}
