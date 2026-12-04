import { useId, useState } from "react";
import { locationKeys } from "../../../shared/locations.js";
import { offerTypes, readOffers, storageKey } from "../../data/offers";
import { addOfferPhotos, clearOfferPhotos, maxOfferPhotos, offerPhotoTypes } from "../../data/offerPhotos";
import LocationFields from "./LocationFields";
import styles from "../../style/Home/ProductsServices.module.css";

export default function AddOfferDialog({ dialogRef, onAdd }) {
  const titleId = useId();
  const [locationVersion, setLocationVersion] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function addOffer(event) {
    event.preventDefault();
    if (saving) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = data.get("name").trim();
    const description = data.get("description").trim();

    if (!name || !description) {
      const field = form.elements.namedItem(name ? "description" : "name");
      field.setCustomValidity("Введіть текст.");
      field.reportValidity();
      return;
    }

    const offer = {
      id: crypto.randomUUID?.() ?? String(Date.now()) + Math.random(),
      type: data.get("type"),
      name,
      description,
      details: data.get("details").trim(),
      ...Object.fromEntries(locationKeys.map((key) => [key, data.get(key)?.trim() ?? ""])),
      price: data.get("price").trim(),
    };
    const photos = data.getAll("photos").filter((file) => file.name);
    setError("");
    setSaving(true);
    try {
      if (photos.length) await addOfferPhotos(offer.id, photos);
      let saved = true;
      try {
        localStorage.setItem(storageKey, JSON.stringify([offer, ...readOffers()]));
      } catch {
        if (photos.length) {
          await clearOfferPhotos(offer.id).catch(() => {});
          throw new Error("Не вдалося зберегти пропозицію з фото. Спробуйте ще раз.");
        }
        saved = false;
      }
      form.reset();
      setLocationVersion((version) => version + 1);
      dialogRef.current.close();
      onAdd(offer, saved);
    } catch (cause) {
      setError(cause instanceof Error && !(cause instanceof DOMException) ? cause.message : "Не вдалося зберегти фото в браузері.");
    } finally {
      setSaving(false);
    }
  }

  function clearValidation(event) {
    event.currentTarget.setCustomValidity("");
  }

  return (
    <dialog ref={dialogRef} className={styles.dialog} aria-labelledby={titleId} onCancel={(event) => {
      if (saving) event.preventDefault();
    }}>
      <form className={styles.closeForm} method="dialog">
        <button type="submit" className={styles.close} aria-label="Закрити форму" disabled={saving}>×</button>
      </form>
      <h3 id={titleId}>Додати товар або послугу</h3>
      <p className={styles.dialogIntro}>Пропозиція зберігатиметься в цьому браузері.</p>
      <form className={styles.fields} onSubmit={addOffer}>
        <label>Тип пропозиції
          <select name="type">
            {Object.entries(offerTypes).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label>Назва
          <input name="name" required maxLength={80} onInput={clearValidation} />
        </label>
        <label>Короткий опис
          <textarea name="description" required rows={3} maxLength={280} onInput={clearValidation} />
        </label>
        <LocationFields key={locationVersion} />
        <label>Ціна або умови оплати
          <input name="price" maxLength={80} placeholder="Наприклад, від 500 ₴" />
        </label>
        <label>Деталі
          <textarea name="details" rows={4} maxLength={1200} placeholder="Умови доставки, формат роботи чи строки" />
        </label>
        <label>Фотографії
          <input name="photos" type="file" accept={offerPhotoTypes} multiple onChange={() => setError("")} />
          <small>До {maxOfferPhotos} фото у форматі JPG, PNG або WebP, до 8 МБ кожне.</small>
        </label>
        {error && <p role="alert">{error}</p>}
        <button className={styles.action} type="submit" disabled={saving}>{saving ? "Зберігаємо…" : "Додати до добірки"}</button>
      </form>
    </dialog>
  );
}
