import fs from 'fs';
import path from 'path';

// Mock DB File Path
const MOCK_DB_PATH = path.join(process.cwd(), 'agency_state_firestore_mock.json');

// Helper to read Mock DB
function readMockDb(): any {
  if (!fs.existsSync(MOCK_DB_PATH)) {
    fs.writeFileSync(MOCK_DB_PATH, JSON.stringify({ task_queue: {} }, null, 2));
  }
  try {
    return JSON.parse(fs.readFileSync(MOCK_DB_PATH, 'utf8'));
  } catch (e) {
    return { task_queue: {} };
  }
}

// Helper to write Mock DB
function writeMockDb(data: any) {
  fs.writeFileSync(MOCK_DB_PATH, JSON.stringify(data, null, 2));
}

// Export a mock db object
export const db: any = { isMock: true };

// Export collection mock
export function collection(database: any, collectionPath: string) {
  return { type: 'collection', path: collectionPath };
}

// Export doc mock
export function doc(database: any, collectionPath: string, docId?: string) {
  let id = docId;
  let path = collectionPath;
  if (!docId) {
    // If only 2 arguments are passed, parse the collectionPath (e.g. "task_queue/some_id")
    const parts = collectionPath.split('/');
    path = parts[0];
    id = parts[1];
  }
  return { type: 'doc', path, id };
}

// Export addDoc mock
export async function addDoc(collRef: any, data: any) {
  const dbData = readMockDb();
  const id = 'task_' + Math.random().toString(36).substring(2, 11);
  if (!dbData[collRef.path]) {
    dbData[collRef.path] = {};
  }
  dbData[collRef.path][id] = { ...data, id };
  writeMockDb(dbData);
  return { id };
}

// Export setDoc mock
export async function setDoc(docRef: any, data: any) {
  const dbData = readMockDb();
  if (!dbData[docRef.path]) {
    dbData[docRef.path] = {};
  }
  dbData[docRef.path][docRef.id] = { ...data, id: docRef.id };
  writeMockDb(dbData);
}

// Export updateDoc mock
export async function updateDoc(docRef: any, data: any) {
  const dbData = readMockDb();
  if (dbData[docRef.path] && dbData[docRef.path][docRef.id]) {
    dbData[docRef.path][docRef.id] = {
      ...dbData[docRef.path][docRef.id],
      ...data
    };
    writeMockDb(dbData);
  }
}

// Export getDoc mock
export async function getDoc(docRef: any) {
  const dbData = readMockDb();
  const docData = dbData[docRef.path]?.[docRef.id];
  return {
    exists: () => !!docData,
    id: docRef.id,
    data: () => docData
  };
}

// Global active snapshot listeners tracking
const listeners: Array<{
  ref: any;
  callback: (snap: any) => void;
  lastStateStr: string;
}> = [];

// Export onSnapshot mock
export function onSnapshot(ref: any, callback: (snap: any) => void) {
  const listener = {
    ref,
    callback,
    lastStateStr: ''
  };
  listeners.push(listener);

  // Trigger immediately
  triggerListener(listener);

  // Unsubscribe function
  return () => {
    const idx = listeners.indexOf(listener);
    if (idx !== -1) {
      listeners.splice(idx, 1);
    }
  };
}

// Helper to trigger a single listener
function triggerListener(listener: any) {
  const dbData = readMockDb();
  const ref = listener.ref;

  if (ref.type === 'collection') {
    const collectionData = dbData[ref.path] || {};
    const stateStr = JSON.stringify(collectionData);
    if (listener.lastStateStr !== stateStr) {
      // Calculate what changed
      const lastState = listener.lastStateStr ? JSON.parse(listener.lastStateStr) : {};
      listener.lastStateStr = stateStr;

      const docChanges: any[] = [];
      // Find added or modified docs
      for (const id of Object.keys(collectionData)) {
        const currentDoc = collectionData[id];
        const prevDoc = lastState[id];
        if (!prevDoc) {
          docChanges.push({
            type: 'added',
            doc: { id, data: () => currentDoc }
          });
        } else if (JSON.stringify(currentDoc) !== JSON.stringify(prevDoc)) {
          docChanges.push({
            type: 'modified',
            doc: { id, data: () => currentDoc }
          });
        }
      }
      // Trigger callback
      listener.callback({
        docChanges: () => docChanges,
        forEach: (cb: any) => {
          Object.keys(collectionData).forEach(id => {
            cb({ id, data: () => collectionData[id] });
          });
        }
      });
    }
  } else if (ref.type === 'doc') {
    const docData = dbData[ref.path]?.[ref.id];
    const stateStr = JSON.stringify(docData || null);
    if (listener.lastStateStr !== stateStr) {
      listener.lastStateStr = stateStr;
      listener.callback({
        exists: () => !!docData,
        id: ref.id,
        data: () => docData
      });
    }
  }
}

// Poll mock DB every 100ms for cross-process live updates
setInterval(() => {
  if (listeners.length > 0) {
    listeners.forEach(triggerListener);
  }
}, 100);
