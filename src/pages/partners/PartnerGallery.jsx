import { useId, useState } from "react";
import { maxPartnerPhotos, partnerPhotoTypes } from "../../../shared/partnerPhotos.js";
import PhotoStrip from "../../components/shared/PhotoStrip";
import encodePartnerPhotos from "./encodePartnerPhotos";
import styles from "./PartnerBoard.module.css";

export default function PartnerGallery({ post, name, panelClass, onUpload }) {
  const titleId = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const photos = post.photos ?? [];

  async function upload(event) {
    const input = event.currentTarget;
    const files = Array.from(input.files);
    if (!files.length) return;
    input.value = "";
    setBusy(true);
    setNotice("");
    setError("");
    try {
      await onUpload(post.id, await encodePartnerPhotos(files, photos.length));
      setNotice("Фото додано до галереї.");
    } catch (cause) {
      setError(cause.message || "Не вдалося зберегти фото.");
    } finally {
      setBusy(false);
    }
  }

  const heading = <h2 id={titleId}>Фотографії</h2>;
  return (
    <section className={panelClass} aria-labelledby={titleId}>
      {photos.length ? <PhotoStrip id={`${titleId}-track`} heading={heading} photos={photos} name={name} /> : (
        <>
          {heading}
          <p className={styles.galleryEmpty}>До цього оголошення ще не додали фото.</p>
        </>
      )}
      {post.own && photos.length < maxPartnerPhotos && (
        <label className={styles.galleryUpload}>
          <span>{busy ? "Завантажуємо фото…" : `Додати фото (${photos.length}/${maxPartnerPhotos})`}</span>
          <input type="file" multiple accept={partnerPhotoTypes.join(",")} onChange={upload} disabled={busy} />
          <small>JPG, PNG або WebP, до 4 МБ кожне.</small>
        </label>
      )}
      {notice && <p className={styles.notice} role="status">{notice}</p>}
      {error && <p className={styles.error} role="alert">{error}</p>}
    </section>
  );
}
