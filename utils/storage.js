const STORAGE_KEYS = {
  INSTANCES: 'instances',
  LAST_INSTANCE: 'lastInstanceId'
};

const DEFAULT_INSTANCE = {
  id: '',
  name: '',
  token: '',
  databaseId: '',
  color: '#6366f1',
  properties: {
    title: 'Name',
    url: 'URL',
    date: 'Added',
    type: 'Type',
    tags: ''
  }
};

async function getInstances() {
  const result = await chrome.storage.local.get(STORAGE_KEYS.INSTANCES);
  return result[STORAGE_KEYS.INSTANCES] || [];
}

async function setInstances(instances) {
  await chrome.storage.local.set({ [STORAGE_KEYS.INSTANCES]: instances });
}

async function getInstance(id) {
  const instances = await getInstances();
  return instances.find(inst => inst.id === id);
}

async function addInstance(instance) {
  const instances = await getInstances();
  const newInstance = {
    ...DEFAULT_INSTANCE,
    ...instance,
    id: generateId()
  };
  instances.push(newInstance);
  await setInstances(instances);
  return newInstance;
}

async function updateInstance(id, updates) {
  const instances = await getInstances();
  const index = instances.findIndex(inst => inst.id === id);
  if (index !== -1) {
    instances[index] = { ...instances[index], ...updates };
    await setInstances(instances);
    return instances[index];
  }
  return null;
}

async function deleteInstance(id) {
  const instances = await getInstances();
  const filtered = instances.filter(inst => inst.id !== id);
  await setInstances(filtered);
}

async function getLastInstanceId() {
  const result = await chrome.storage.local.get(STORAGE_KEYS.LAST_INSTANCE);
  return result[STORAGE_KEYS.LAST_INSTANCE] || null;
}

async function setLastInstanceId(id) {
  await chrome.storage.local.set({ [STORAGE_KEYS.LAST_INSTANCE]: id });
}

function generateId() {
  return 'inst_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    getInstances,
    setInstances,
    getInstance,
    addInstance,
    updateInstance,
    deleteInstance,
    getLastInstanceId,
    setLastInstanceId,
    STORAGE_KEYS,
    DEFAULT_INSTANCE
  };
}

if (typeof window !== 'undefined') {
  window.getInstances = getInstances;
  window.setInstances = setInstances;
  window.getInstance = getInstance;
  window.addInstance = addInstance;
  window.updateInstance = updateInstance;
  window.deleteInstance = deleteInstance;
  window.getLastInstanceId = getLastInstanceId;
  window.setLastInstanceId = setLastInstanceId;
}
