/**
 * Local-first image storage for Haru Notes.
 * - Inside HaruOs.app (macOS): writes real image files to ~/Documents/HaruOsData/images/
 *   and serves them via `haruos://app/haru-images/<filename>`.
 * - In web browsers: stores Blobs in IndexedDB (`haruos_media_db`) and returns `haru-img://<id>`,
 *   avoiding localStorage's 5MB quota completely.
 */

const DB_NAME = 'haruos_media_db';
const STORE_NAME = 'images';
const DB_VERSION = 1;

const objectUrlCache = new Map<string, string>();

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/**
 * Downscales massive screenshots/photos (> 2200px) to keep notes snappy while preserving clarity.
 * Leaves GIFs and SVGs untouched.
 */
async function optimizeImageBlob(blob: Blob): Promise<Blob> {
  if (
    blob.type === 'image/gif' ||
    blob.type === 'image/svg+xml' ||
    blob.size < 350_000
  ) {
    return blob;
  }

  try {
    const bitmap = await createImageBitmap(blob);
    const maxDim = 2200;
    if (bitmap.width <= maxDim && bitmap.height <= maxDim) {
      bitmap.close();
      return blob;
    }

    const scale = Math.min(maxDim / bitmap.width, maxDim / bitmap.height);
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      bitmap.close();
      return blob;
    }
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const outType = blob.type === 'image/png' ? 'image/png' : 'image/jpeg';
    return await new Promise<Blob>((resolve) => {
      canvas.toBlob(
        (result) => resolve(result || blob),
        outType,
        outType === 'image/jpeg' ? 0.88 : undefined
      );
    });
  } catch {
    return blob;
  }
}

export async function saveNoteImage(rawBlob: Blob): Promise<string> {
  const blob = await optimizeImageBlob(rawBlob);
  const mime = blob.type || 'image/png';

  // 1. Native macOS HaruOs.app — save directly to ~/Documents/HaruOsData/images/
  if (window.__HARUOS_NATIVE__?.saveImage) {
    const dataUrl = await blobToDataUrl(blob);
    return await window.__HARUOS_NATIVE__.saveImage(dataUrl, mime);
  }

  // 2. Web browser — store Blob in IndexedDB
  const id = `img_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(blob, id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    const objUrl = URL.createObjectURL(blob);
    objectUrlCache.set(id, objUrl);
    return `haru-img://${id}`;
  } catch {
    // Ultimate fallback: inline data URL
    return await blobToDataUrl(blob);
  }
}

export async function resolveNoteImageUrl(src: string): Promise<string> {
  if (!src.startsWith('haru-img://')) {
    return src;
  }

  const id = src.slice('haru-img://'.length);
  const cached = objectUrlCache.get(id);
  if (cached) return cached;

  try {
    const db = await openDb();
    const blob = await new Promise<Blob | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => resolve(req.result as Blob | undefined);
      req.onerror = () => reject(req.error);
    });
    if (blob) {
      const objUrl = URL.createObjectURL(blob);
      objectUrlCache.set(id, objUrl);
      return objUrl;
    }
  } catch {
    // ignore
  }
  return '';
}

export function isSafeImageSrc(src: string): boolean {
  const trimmed = src.trim();
  return (
    trimmed.startsWith('haruos://') ||
    trimmed.startsWith('haru-img://') ||
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://')
  );
}
