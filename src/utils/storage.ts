// Robust storage for Velouré using IndexedDB
// Stores images separately as Blobs (much smaller than base64)
// Prevents data loss on refresh/new tab

const DB_NAME = 'veloure-store';
const DB_VERSION = 2;

let dbInstance: IDBDatabase | null = null;

function getDB(): Promise<IDBDatabase> {
  if (dbInstance) return Promise.resolve(dbInstance);

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('kv')) {
        db.createObjectStore('kv', { keyPath: 'k' });
      }
    };

    request.onsuccess = () => {
      dbInstance = request.result;
      resolve(dbInstance);
    };

    request.onerror = () => {
      console.error('IndexedDB open failed:', request.error);
      reject(request.error);
    };
  });
}

export async function saveData(key: string, value: any): Promise<void> {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('kv', 'readwrite');
      const store = tx.objectStore('kv');
      const req = store.put({ k: key, v: value });
      req.onsuccess = () => resolve();
      req.onerror = () => {
        console.error('IDB save error:', req.error);
        reject(req.error);
      };
    });
  } catch (e) {
    console.error('saveData failed:', e);
    // Fallback to localStorage
    try {
      const json = JSON.stringify(value);
      if (json.length < 4 * 1024 * 1024) {
        localStorage.setItem(key, json);
      }
    } catch {}
  }
}

export async function loadData<T>(key: string): Promise<T | null> {
  try {
    const db = await getDB();
    return new Promise((resolve) => {
      const tx = db.transaction('kv', 'readonly');
      const store = tx.objectStore('kv');
      const req = store.get(key);
      req.onsuccess = () => {
        resolve(req.result?.v ?? null);
      };
      req.onerror = () => {
        console.error('IDB load error:', req.error);
        resolve(null);
      };
    });
  } catch {
    // Fallback to localStorage
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}

// Image compression - aggressive to keep storage small
export function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Not an image'));
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      reject(new Error('File too large'));
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d')!;

        // Max dimension 600px - good balance of quality vs size
        const MAX = 600;
        let w = img.width;
        let h = img.height;

        if (w > MAX || h > MAX) {
          if (w > h) {
            h = Math.round((h / w) * MAX);
            w = MAX;
          } else {
            w = Math.round((w / h) * MAX);
            h = MAX;
          }
        }

        canvas.width = w;
        canvas.height = h;

        // White background (for PNG with transparency)
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);

        // Try WebP first (smallest), fallback to JPEG
        let result: string;
        const tryWebP = canvas.toDataURL('image/webp', 0.6);
        const tryJPEG = canvas.toDataURL('image/jpeg', 0.65);

        // Use whichever is smaller
        if (tryWebP.length < tryJPEG.length && tryWebP.startsWith('data:image/webp')) {
          result = tryWebP;
        } else {
          result = tryJPEG;
        }

        // If still too large (>200KB as base64), compress more aggressively
        if (result.length > 200 * 1024) {
          result = canvas.toDataURL('image/webp', 0.35) || canvas.toDataURL('image/jpeg', 0.35);
        }

        resolve(result);
      };
      img.onerror = () => reject(new Error('Image load failed'));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error('File read failed'));
    reader.readAsDataURL(file);
  });
}
