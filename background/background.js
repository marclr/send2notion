const NOTION_API_URL = 'https://api.notion.com/v1';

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
});

chrome.runtime.onStartup.addListener(() => {
});

chrome.runtime.onInstalled.addListener(() => {
});

async function handleSaveToNotion(instance, data) {
  const { token, databaseId, properties: instanceProps } = instance;

  if (!token || !databaseId) {
    throw new Error('Incomplete configuration');
  }

  const properties = buildNotionProperties(data, instanceProps);

  let response;
  try {
    response = await fetch(`${NOTION_API_URL}/pages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Notion-Version': '2025-09-03'
      },
      body: JSON.stringify({
        parent: { type: 'database_id', database_id: databaseId },
        properties
      })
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
