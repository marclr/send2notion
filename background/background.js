const NOTION_API_URL = 'https://api.notion.com/v1';

// Detection patterns (copied from detector.js for background context)
const TYPE_PATTERNS = {
  video: ['youtube.com', 'youtu.be', 'vimeo.com', 'twitch.tv', 'dailymotion.com', 'bilibili.com'],
  blog: ['medium.com', 'dev.to', 'ghost.org', 'substack.com', 'hashnode.dev', 'blogger.com', 'wordpress.com'],
  news: ['news.ycombinator.com', 'reuters.com', 'theverge.com', 'bbc.com', 'nytimes.com', 'elpais.com', 'marca.com'],
  code: ['github.com', 'gitlab.com', 'bitbucket.org', 'stackoverflow.com', 'npmjs.com', 'pypi.org', 'crates.io'],
  docs: ['readme.io', 'readthedocs.org', 'docs.rs', 'developer.mozilla.org', 'docs.python.org', 'docs.github.com']
};

const TAG_PATTERNS = {
  'youtube.com': ['video', 'youtube'],
  'youtu.be': ['video', 'youtube'],
  'medium.com': ['blog', 'medium'],
  'dev.to': ['blog', 'dev.to'],
  'github.com': ['code', 'repo', 'github'],
  'stackoverflow.com': ['Q&A', 'programming'],
  'news.ycombinator.com': ['news', 'hackernews'],
  'reddit.com': ['social', 'reddit'],
  'twitter.com': ['social', 'twitter'],
  'x.com': ['social', 'twitter'],
  'wikipedia.org': ['reference', 'wiki']
};

function getDomain(url) {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

function detectAll(url) {
  const domain = getDomain(url);

  // Detect type
  let type = 'article';
  for (const [t, patterns] of Object.entries(TYPE_PATTERNS)) {
    if (patterns.some(pattern => domain.includes(pattern))) {
      type = t;
      break;
    }
  }

  // Detect tags
  const tags = new Set();
  for (const [pattern, tagList] of Object.entries(TAG_PATTERNS)) {
    if (domain.includes(pattern.replace(/^www\./, ''))) {
      tagList.forEach(tag => tags.add(tag));
    }
  }

  // Source
  const parts = domain.split('.');
  const source = parts.length >= 2 ? parts[0] : domain;

  return { type, tags: Array.from(tags), source };
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'saveToNotion') {
    handleSaveToNotion(message.instance, message.data)
      .then(result => {
        sendResponse(result);
      })
      .catch(error => {
        sendResponse({ success: false, error: error.message });
      });
    return true;
  }

  if (message.action === 'checkDuplicate') {
    checkDuplicateUrl(message.token, message.databaseId, message.url)
      .then(result => {
        sendResponse(result);
      })
      .catch(error => {
        sendResponse({ exists: false, error: error.message });
      });
    return true;
  }

  if (message.action === 'getActiveTab') {
    chrome.tabs.query({ active: true, currentWindow: true })
      .then(tabs => {
        sendResponse({ tab: tabs[0] });
      })
      .catch(error => {
        sendResponse({ error: error.message });
      });
    return true;
  }
});

// Keyboard shortcut command listener
chrome.commands.onCommand.addListener(async (command) => {
  if (command === 'quick-save') {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab || !tab.url) {
        return;
      }

      // Get instances and last used instance
      const instances = await getStorageInstances();
      if (!instances || instances.length === 0) {
        return;
      }

      const lastInstanceId = await getStorageLastInstanceId();
      const lastInstance = instances.find(i => i.id === lastInstanceId) || instances[0];

      if (!lastInstance || !lastInstance.token || !lastInstance.databaseId) {
        return;
      }

      // Detect type and tags
      const detection = detectAll(tab.url);

      const pageData = {
        url: tab.url,
        title: tab.title,
        type: detection.type,
        tags: detection.tags,
        dateAdded: new Date().toISOString().split('T')[0]
      };

      // Save directly
      const result = await handleSaveToNotion(lastInstance, pageData);

      // Show notification
      if (result.success) {
        chrome.notifications.create({
          type: 'basic',
          iconUrl: 'icons/icon48.png',
          title: 'Save2Notion',
          message: `Saved: ${tab.title.substring(0, 50)}`
        });
      } else {
        chrome.notifications.create({
          type: 'basic',
          iconUrl: 'icons/icon48.png',
          title: 'Save2Notion - Error',
          message: result.error || 'Failed to save'
        });
      }
    } catch (error) {
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon48.png',
        title: 'Save2Notion - Error',
        message: error.message
      });
    }
  }
});

// Storage helpers (same as storage.js but for background context)
async function getStorageInstances() {
  const result = await chrome.storage.local.get('instances');
  return result.instances || [];
}

async function getStorageLastInstanceId() {
  const result = await chrome.storage.local.get('lastInstanceId');
  return result.lastInstanceId || null;
}

chrome.runtime.onStartup.addListener(() => {
});

chrome.runtime.onInstalled.addListener(() => {
});

// Check if URL already exists in database
async function checkDuplicateUrl(token, databaseId, url) {
  const urlProp = 'URL'; // Default, should match instance properties

  try {
    const response = await fetch(`${NOTION_API_URL}/databases/${databaseId}/query`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Notion-Version': '2025-09-03'
      },
      body: JSON.stringify({
        filter: {
          property: urlProp,
          url: { equals: url }
        }
      })
    });

    if (!response.ok) {
      // If filter fails (property might not exist), return false
      return { exists: false, error: null };
    }

    const data = await response.json();
    return { exists: (data.results?.length > 0), error: null };
  } catch (e) {
    return { exists: false, error: e.message };
  }
}

async function handleSaveToNotion(instance, data) {
  const { token, databaseId, properties: instanceProps } = instance;

  if (!token || !databaseId) {
    throw new Error('Incomplete configuration');
  }

  const properties = buildNotionProperties(data, instanceProps);

  // Build request body (metadata only)
  const requestBody = {
    parent: { type: 'database_id', database_id: databaseId },
    properties
  };

  let response;
  try {
    response = await fetch(`${NOTION_API_URL}/pages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Notion-Version': '2025-09-03'
      },
      body: JSON.stringify(requestBody)
    });
  } catch (networkError) {
    throw new Error(`Error de red: ${networkError.message}`);
  }

  const contentType = response.headers.get('content-type') || '';
  let result;
  if (!contentType.includes('application/json')) {
    throw new Error(`Error de Notion: ${response.status} ${response.statusText}`);
  }

  if (!response.ok) {
    const error = await response.json();
    throw new Error(formatNotionError(error));
  }

  result = await response.json();
  return {
    success: true,
    pageId: result.id,
    url: result.url
  };
}

function buildNotionProperties(data, props) {
  const properties = {};
  const p = props || {
    title: 'Name',
    url: 'URL',
    date: 'Added',
    type: 'Type',
    tags: ''
  };

  if (data.title && p.title) {
    properties[p.title] = {
      title: [{ text: { content: data.title } }]
    };
  }

  if (data.url && p.url) {
    properties[p.url] = { url: data.url };
  }

  if (data.dateAdded && p.date) {
    properties[p.date] = { date: { start: data.dateAdded } };
  }

  if (data.type && p.type) {
    properties[p.type] = { select: { name: capitalizeFirst(data.type) } };
  }

  if (data.tags && data.tags.length > 0 && p.tags) {
    properties[p.tags] = { multi_select: data.tags.map(tag => ({ name: tag })) };
  }

  return properties;
}

function capitalizeFirst(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function formatNotionError(error) {
  if (!error || !error.message) {
    return 'Error desconocido';
  }

  const code = error.code;
  const message = error.message;

  switch (code) {
    case 'object_not_found':
      return 'Database not found. Verify the ID and that it is shared with the integration.';
    case 'unauthorized':
      return 'Invalid token. Verify the integration token.';
    case 'validation_error':
      return 'Validation error. Verify the database has the correct properties.';
    case 'rate_limited':
      return 'Rate limit reached. Try again in a few seconds.';
    default:
      return message || `Error: ${code}`;
  }
}
