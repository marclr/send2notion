let currentTab = null;
let selectedInstance = null;
let currentTags = [];

// Local fallback implementations (used if shared.js not available)
function buildNotionProperties(data, props) {
  const properties = {};
  const p = props || { title: 'Name', url: 'URL', date: 'Added', type: 'Type', tags: '' };
  if (data.title && p.title) properties[p.title] = { title: [{ text: { content: data.title } }] };
  if (data.url && p.url) properties[p.url] = { url: data.url };
  if (data.dateAdded && p.date) properties[p.date] = { date: { start: data.dateAdded } };
  if (data.type && p.type) properties[p.type] = { select: { name: data.type.charAt(0).toUpperCase() + data.type.slice(1) } };
  if (data.tags && data.tags.length > 0 && p.tags) properties[p.tags] = { multi_select: data.tags.map(t => ({ name: t })) };
  return properties;
}

document.addEventListener('DOMContentLoaded', init);

async function init() {
  setupEventListeners();
  await loadInstances();
  await loadCurrentTab();
}

function setupEventListeners() {
  document.getElementById('settings-btn').addEventListener('click', openSettings);
  document.getElementById('setup-btn').addEventListener('click', openSettings);
  document.getElementById('instance-select').addEventListener('change', onInstanceChange);
  document.getElementById('type-select').addEventListener('change', onTypeChange);
  document.getElementById('tags-input').addEventListener('keydown', onTagsKeydown);
  document.getElementById('save-btn').addEventListener('click', saveToNotion);

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    // Enter to save (when not in tags input)
    if (e.key === 'Enter' && document.activeElement.id !== 'tags-input') {
      e.preventDefault();
      const saveBtn = document.getElementById('save-btn');
      if (!saveBtn.disabled) {
        saveToNotion();
      }
    }
    // Escape to close
    if (e.key === 'Escape') {
      window.close();
    }
  });
}

async function loadInstances() {
  const instances = await getInstances();
  const select = document.getElementById('instance-select');
  const noInstances = document.getElementById('no-instances');
  const mainForm = document.getElementById('main-form');
  const saveBtn = document.getElementById('save-btn');

  if (instances.length === 0) {
    noInstances.classList.remove('hidden');
    mainForm.classList.add('hidden');
    return;
  }

  noInstances.classList.add('hidden');
  mainForm.classList.remove('hidden');

  const lastInstanceId = await getLastInstanceId();
  
  select.innerHTML = '<option value="">Selecciona instancia...</option>';
  instances.forEach(inst => {
    const option = document.createElement('option');
    option.value = inst.id;
    option.textContent = inst.name;
    if (inst.id === lastInstanceId) {
      option.selected = true;
    }
    select.appendChild(option);
  });

  if (lastInstanceId && instances.find(i => i.id === lastInstanceId)) {
    select.value = lastInstanceId;
    await onInstanceChange();
  }
}

async function loadCurrentTab() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    currentTab = tab;

    const titleEl = document.getElementById('page-title');
    const urlEl = document.getElementById('page-url');
    const faviconEl = document.getElementById('favicon');

    titleEl.textContent = tab.title || 'Untitled';
    urlEl.textContent = tab.url || '';
    
    if (tab.favIconUrl) {
      faviconEl.src = tab.favIconUrl;
      faviconEl.classList.remove('hidden');
    }

    if (tab.url) {
      const detection = detectAll(tab.url);
      
      document.getElementById('type-select').value = detection.type;
      currentTags = [...detection.tags];
      renderTags();
    }

    checkFormValidity();
  } catch (error) {
    showMessage('Error loading tab', 'error');
  }
}

function onInstanceChange() {
  const select = document.getElementById('instance-select');
  selectedInstance = select.value;
  checkFormValidity();
}

function onTypeChange() {
  checkFormValidity();
}

function onTagsKeydown(e) {
  if (e.key === 'Enter' || e.key === ',') {
    e.preventDefault();
    const input = e.target;
    const value = input.value.trim().replace(',', '');
    
    if (value && !currentTags.includes(value.toLowerCase())) {
      currentTags.push(value.toLowerCase());
      renderTags();
    }
    
    input.value = '';
  }
}

function renderTags() {
  const container = document.getElementById('auto-tags');
  container.innerHTML = '';
  
  currentTags.forEach((tag, index) => {
    const tagEl = document.createElement('span');
    tagEl.className = 'tag';
    
    const tagText = document.createTextNode(tag);
    tagEl.appendChild(tagText);
    
    const removeBtn = document.createElement('span');
    removeBtn.className = 'tag-remove';
    removeBtn.dataset.index = index;
    removeBtn.textContent = '×';
    removeBtn.addEventListener('click', () => removeTag(index));
    
    tagEl.appendChild(removeBtn);
    container.appendChild(tagEl);
  });
}

function removeTag(index) {
  currentTags.splice(index, 1);
  renderTags();
}

function checkFormValidity() {
  const saveBtn = document.getElementById('save-btn');
  const hasInstance = !!document.getElementById('instance-select').value;
  const hasUrl = currentTab && currentTab.url;
  
  saveBtn.disabled = !(hasInstance && hasUrl);
}

function openSettings() {
  chrome.runtime.openOptionsPage();
}

async function saveToNotion() {
  const saveBtn = document.getElementById('save-btn');
  const btnText = saveBtn.querySelector('.btn-text');
  const btnLoading = saveBtn.querySelector('.btn-loading');
  
  saveBtn.disabled = true;
  btnText.classList.add('hidden');
  btnLoading.classList.remove('hidden');
  hideMessage();

  try {
    const instanceId = document.getElementById('instance-select').value;
    const instance = await getInstance(instanceId);
    
    if (!instance) {
      throw new Error('Instancia no encontrada');
    }

    if (!instance.token || !instance.databaseId) {
      throw new Error('Incomplete instance. Go to Settings and complete the configuration.');
    }

    await setLastInstanceId(instanceId);

    // Check for duplicate URL (optional - don't fail if it errors)
    try {
      const duplicateCheck = await chrome.runtime.sendMessage({
        action: 'checkDuplicate',
        token: instance.token,
        databaseId: instance.databaseId,
        url: currentTab.url
      });

      if (duplicateCheck?.exists) {
        const proceed = confirm('This URL already exists in the database. Save anyway?');
        if (!proceed) {
          saveBtn.disabled = false;
          btnText.classList.remove('hidden');
          btnLoading.classList.add('hidden');
          return;
        }
      }
    } catch (e) {
      // Duplicate check is optional, continue if it fails
      console.log('Duplicate check skipped:', e.message);
    }

    const pageData = {
      url: currentTab.url,
      title: currentTab.title,
      type: document.getElementById('type-select').value,
      tags: currentTags,
      dateAdded: new Date().toISOString().split('T')[0]
    };

    let result;
    
    // Try background first with timeout, fallback to direct
    try {
      result = await Promise.race([
        chrome.runtime.sendMessage({
          action: 'saveToNotion',
          instance: instance,
          data: pageData
        }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 3000))
      ]);
    } catch (e) {
      showMessage('Guardando directamente...', 'info');
      result = await saveDirectToNotion(instance, pageData);
    }

    if (result.success) {
      showMessage('Guardado correctamente en ' + instance.name, 'success', result.url);
    } else {
      throw new Error(result.error || 'Error desconocido');
    }
  } catch (error) {
    showMessage(error.message || 'Error al guardar', 'error');
  } finally {
    saveBtn.disabled = false;
    btnText.classList.remove('hidden');
    btnLoading.classList.add('hidden');
  }
}

async function saveDirectToNotion(instance, data) {
  const { token, databaseId } = instance;
  const NOTION_API_URL = 'https://api.notion.com/v1';

  const properties = buildNotionProperties(data, instance.properties);

  // Build request body (metadata only - no content blocks)
  const requestBody = {
    parent: { type: 'database_id', database_id: databaseId },
    properties
  };

  try {
    const response = await fetch(`${NOTION_API_URL}/pages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Notion-Version': '2025-09-03'
      },
      body: JSON.stringify(requestBody)
    });

    const responseData = await response.json();

    if (!response.ok) {
      const errorCode = responseData.code || 'unknown';
      const errorMsg = responseData.message || 'Notion Error';
      
      if (errorCode === 'object_not_found') {
        if (errorMsg.includes('database')) {
          return { success: false, error: 'Database not shared. Go to Notion → your database → ⋯ → Connect to → select your integration.' };
        }
        return { success: false, error: errorMsg };
      }
      if (errorCode === 'unauthorized') {
        return { success: false, error: 'Invalid token. Verify the integration token.' };
      }
      return { success: false, error: `${errorMsg} (${errorCode})` };
    }

    return { success: true, pageId: responseData.id, url: responseData.url };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

// Use shared utilities from shared.js

function showMessage(text, type, notionUrl = null) {
  const msgEl = document.getElementById('message');
  msgEl.innerHTML = ''; // Clear previous content
  msgEl.className = `message ${type}`;
  msgEl.classList.remove('hidden');

  // Add text
  const textNode = document.createTextNode(text);
  msgEl.appendChild(textNode);

  // Add "Open in Notion" link for success messages
  if (type === 'success' && notionUrl) {
    const link = document.createElement('a');
    link.href = notionUrl;
    link.target = '_blank';
    link.textContent = ' → Abrir en Notion';
    link.className = 'notion-link';
    link.style.display = 'block';
    link.style.marginTop = '8px';
    link.style.fontWeight = '500';
    msgEl.appendChild(link);
  }
}

function hideMessage() {
  const msgEl = document.getElementById('message');
  msgEl.classList.add('hidden');
}
