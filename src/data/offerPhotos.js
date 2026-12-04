export const maxOfferPhotos = 6;
export const offerPhotoTypes = "image/jpeg,image/png,image/webp";
const maxPhotoSize = 8 * 1024 * 1024;
const storeName = "offers";

function openPhotoDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("business-navigator-offer-photos", 1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function photoTransaction(id, mode, update) {
  const db = await openPhotoDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, mode);
      const store = transaction.objectStore(storeName);
      const request = store.get(id);
      let photos;
      let error;
      request.onsuccess = () => {
        photos = request.result ?? [];
        if (mode === "readonly") return;
        try {
          photos = update(photos);
          if (photos.length) store.put(photos, id);
          else store.delete(id);
        } catch (cause) {
          error = cause;
          transaction.abort();
        }
      };
      transaction.oncomplete = () => resolve(photos);
      transaction.onabort = () => reject(error ?? transaction.error);
    });
  } finally {
    db.close();
  }
}

export function readOfferPhotos(id) {
  return photoTransaction(id, "readonly");
}

export async function addOfferPhotos(id, files) {
  if (files.length > maxOfferPhotos) throw new Error(`Можна додати до ${maxOfferPhotos} фото на пропозицію.`);
  for (const file of files) {
    if (!offerPhotoTypes.split(",").includes(file.type) || file.size > maxPhotoSize) {
      throw new Error("Виберіть фото у форматі JPG, PNG або WebP до 8 МБ кожне.");
    }
    const source = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = source;
      await img.decode();
    } catch {
      throw new Error("Одне з фото пошкоджене або не відкривається в браузері.");
    } finally {
      URL.revokeObjectURL(source);
    }
  }

  return photoTransaction(id, "readwrite", (photos) => {
    if (photos.length + files.length > maxOfferPhotos) {
      throw new Error(`Можна додати до ${maxOfferPhotos} фото на пропозицію.`);
    }
    return [...photos, ...files];
  });
}

export function clearOfferPhotos(id) {
  return photoTransaction(id, "readwrite", () => []);
}
