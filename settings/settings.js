let editingId = null;

document.addEventListener('DOMContentLoaded', init);

async function init() {
  setupEventListeners();
  await loadInstances();
}

function setupEventListeners() {
  document.getElementById('add-btn').addEventListener('click', showAddForm);
  document.getElementById('cancel-btn').addEventListener('click', hideForm);
  document.getElementById('save-form-btn').addEventListener('click', saveInstance);
}

async function loadInstances() {
  const instances = await getInstances();
  const container = document.getElementById('instances-list');
  
  if (instances.length === 0) {
    container.innerHTML = '<p class="empty">No hay instancias configuradas</p>';
    return;
  }

  container.innerHTML = instances.map(inst => `
    <div class="instance-card" data-id="${inst.id}">
      <div class="instance-info">
        <div class="instance-color" style="background: ${inst.color || '#6366f1'}"></div>
        <div>
          <div class="instance-name">${escapeHtml(inst.name)}</div>
          <div class="instance-details">${inst.token ? '••••••••' : 'Sin token'}</div>
        </div>
      </div>
      <div class="instance-actions">
        <button class="edit" title="Editar">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
          </svg>
        </button>
        <button class="delete" title="Eliminar">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        </button>
      </div>
    </div>
  `).join('');

  container.querySelectorAll('.instance-card').forEach(card => {
    const id = card.dataset.id;
    card.querySelector('.edit').addEventListener('click', () => editInstance(id));
    card.querySelector('.delete').addEventListener('click', () => confirmAndDeleteInstance(id));
  });
}

function showAddForm() {
  editingId = null;
  document.getElementById('form-title').textContent = 'Nueva Instancia';
  document.getElementById('inst-name').value = '';
  document.getElementById('inst-token').value = '';
  document.getElementById('inst-database').value = '';
  document.getElementById('inst-color').value = '#6366f1';
  document.getElementById('prop-title').value = 'Name';
  document.getElementById('prop-url').value = 'URL';
  document.getElementById('prop-date').value = 'Added';
  document.getElementById('prop-type').value = 'Type';
  document.getElementById('prop-tags').value = '';
  document.getElementById('form-container').classList.remove('hidden');
  document.getElementById('inst-name').focus();
}

async function editInstance(id) {
  const instance = await getInstance(id);
  if (!instance) return;

  editingId = id;
  document.getElementById('form-title').textContent = 'Editar Instancia';
  document.getElementById('inst-name').value = instance.name;
  document.getElementById('inst-token').value = instance.token || '';
  document.getElementById('inst-database').value = instance.databaseId || '';
  document.getElementById('inst-color').value = instance.color || '#6366f1';
  
  const props = instance.properties || { title: 'Name', url: 'URL', date: 'Added', type: 'Type', tags: '' };
  document.getElementById('prop-title').value = props.title || 'Name';
  document.getElementById('prop-url').value = props.url || 'URL';
  document.getElementById('prop-date').value = props.date || 'Added';
  document.getElementById('prop-type').value = props.type || 'Type';
  document.getElementById('prop-tags').value = props.tags || '';
  
  document.getElementById('form-container').classList.remove('hidden');
  document.getElementById('inst-name').focus();
}

function hideForm() {
  editingId = null;
  document.getElementById('form-container').classList.add('hidden');
}

async function saveInstance() {
  const name = document.getElementById('inst-name').value.trim();
  const token = document.getElementById('inst-token').value.trim();
  const databaseId = document.getElementById('inst-database').value.trim().replace(/-/g, '');
  const color = document.getElementById('inst-color').value;

  const properties = {
    title: document.getElementById('prop-title').value.trim() || 'Name',
    url: document.getElementById('prop-url').value.trim() || 'URL',
    date: document.getElementById('prop-date').value.trim() || 'Added',
    type: document.getElementById('prop-type').value.trim() || 'Type',
    tags: document.getElementById('prop-tags').value.trim()
  };

  if (!name) {
    alert('Name is required');
    return;
  }

  if (!token || !(token.startsWith('secret_') || token.startsWith('ntn_'))) {
    alert('Invalid Notion token (must start with secret_ or ntn_)');
    return;
  }

  if (!databaseId || databaseId.length !== 32) {
    alert('Invalid Database ID (must be 32 characters)');
    return;
  }

  const instanceData = {
    name,
    token,
    databaseId,
    color,
    properties
  };

  if (editingId) {
    await updateInstance(editingId, instanceData);
  } else {
    await addInstance(instanceData);
  }

  hideForm();
  await loadInstances();
}

async function confirmAndDeleteInstance(id) {
  const instance = await getInstance(id);
  if (!instance) return;

  if (confirm(`¿Eliminar la instancia "${instance.name}"?`)) {
    await window.deleteInstance(id);
    await loadInstances();
  }
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

async function testInstance(id) {
  const instance = await getInstance(id);
  if (!instance) {
    alert('Instance not found');
    return;
  }
  
  const { token, databaseId, name } = instance;
  
  alert(`Testing "${name}":\n\nToken: ${token ? token.substring(0, 8) + '...' : 'N/A'}\nDatabase ID: ${databaseId}\n\nCheck console (F12) for details.`);
  
  try {
    const response = await fetch('https://api.notion.com/v1/databases/' + databaseId, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Notion-Version': '2025-09-03'
      }
    });
    
    const data = await response.json();
    
    if (response.ok) {
      const dbProps = data.properties || {};
      const propNames = Object.keys(dbProps).map(k => `${k} (${dbProps[k].type})`).join('\n');
      
      const currentConfig = instance.properties || {};
      const configStr = `title: "${currentConfig.title || ''}"
url: "${currentConfig.url || ''}"
date: "${currentConfig.date || ''}"
type: "${currentConfig.type || ''}"
tags: "${currentConfig.tags || ''}"`;
      
      alert(`✅ Connection successful!\n\nDatabase: ${data.title?.[0]?.plain_text || 'Untitled'}\n\nNotion Properties:\n${propNames}\n\nCurrent Config:\n${configStr}`);
    } else {
      alert(`❌ Error: ${data.message}\nCode: ${data.code}`);
    }
  } catch (e) {
    alert('❌ Network error: ' + e.message);
  }
}

window.testInstance = testInstance;
