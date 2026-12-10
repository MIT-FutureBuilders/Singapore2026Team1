// IndexedDB for offline storage and queue management
const DB_NAME = 'artisan-db';
const DB_VERSION = 1;

let db = null;

export async function initDB() {
  if (db) return db;
  
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    
    request.onerror = () => reject(request.error);
    
    request.onsuccess = () => {
      db = request.result;
      resolve(db);
    };
    
    request.onupgradeneeded = (e) => {
      const database = e.target.result;
      
      // Store for captured photos (before submission)
      if (!database.objectStoreNames.contains('photos')) {
        database.createObjectStore('photos', { keyPath: 'id', autoIncrement: true });
      }
      
      // Queue for pending submissions
      if (!database.objectStoreNames.contains('queue')) {
        const queue = database.createObjectStore('queue', { keyPath: 'id', autoIncrement: true });
        queue.createIndex('status', 'status');
        queue.createIndex('createdAt', 'createdAt');
      }
      
      // Local submissions history
      if (!database.objectStoreNames.contains('submissions')) {
        const subs = database.createObjectStore('submissions', { keyPath: 'id' });
        subs.createIndex('createdAt', 'createdAt');
      }
    };
  });
}

export async function savePhoto(angleKey, blob) {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction('photos', 'readwrite');
    const store = tx.objectStore('photos');
    const request = store.put({ id: angleKey, blob, savedAt: Date.now() });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function getPhoto(angleKey) {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction('photos', 'readonly');
    const store = tx.objectStore('photos');
    const request = store.get(angleKey);
    request.onsuccess = () => resolve(request.result?.blob || null);
    request.onerror = () => reject(request.error);
  });
}

export async function clearPhotos() {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction('photos', 'readwrite');
    const store = tx.objectStore('photos');
    const request = store.clear();
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function addToQueue(submission) {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction('queue', 'readwrite');
    const store = tx.objectStore('queue');
    const item = {
      ...submission,
      status: 'pending',
      createdAt: Date.now(),
      retryCount: 0
    };
    const request = store.add(item);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function getPendingSubmissions() {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction('queue', 'readonly');
    const store = tx.objectStore('queue');
    const index = store.index('status');
    const request = index.getAll('pending');
    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
}

export async function updateQueueItem(id, updates) {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction('queue', 'readwrite');
    const store = tx.objectStore('queue');
    const getReq = store.get(id);
    getReq.onsuccess = () => {
      const item = getReq.result;
      if (item) {
        const updated = { ...item, ...updates };
        const putReq = store.put(updated);
        putReq.onsuccess = () => resolve(updated);
        putReq.onerror = () => reject(putReq.error);
      } else {
        reject(new Error('Item not found'));
      }
    };
    getReq.onerror = () => reject(getReq.error);
  });
}

export async function removeFromQueue(id) {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction('queue', 'readwrite');
    const store = tx.objectStore('queue');
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function saveSubmission(submission) {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction('submissions', 'readwrite');
    const store = tx.objectStore('submissions');
    const request = store.put(submission);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Generate a unique submission ID
export function generateSubmissionId() {
  return `sub_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}
