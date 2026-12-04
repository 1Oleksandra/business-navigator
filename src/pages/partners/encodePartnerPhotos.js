import { maxPartnerPhotos, maxPartnerPhotoSize, partnerPhotoTypes } from "../../../shared/partnerPhotos.js";

function readPhoto(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Не вдалося прочитати фото."));
    reader.onload = async () => {
      const image = new Image();
      image.src = reader.result;
      try {
        await image.decode();
        resolve(reader.result.split(",")[1]);
      } catch {
        reject(new Error("Одне з фото пошкоджене або не відкривається в браузері."));
      }
    };
    reader.readAsDataURL(file);
  });
}

export default function encodePartnerPhotos(files, alreadyAdded = 0) {
  if (files.length + alreadyAdded > maxPartnerPhotos) {
    throw new Error(`Можна додати до ${maxPartnerPhotos} фото на оголошення.`);
  }
  if (files.some((file) => !partnerPhotoTypes.includes(file.type) || file.size > maxPartnerPhotoSize)) {
    throw new Error("Виберіть фото у форматі JPG, PNG або WebP до 4 МБ кожне.");
  }
  return Promise.all(files.map(readPhoto));
}
