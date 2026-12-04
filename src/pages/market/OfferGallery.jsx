import { useEffect, useId, useState } from "react";
import PhotoStrip from "../../components/shared/PhotoStrip";
import { addOfferPhotos, maxOfferPhotos, offerPhotoTypes, readOfferPhotos } from "../../data/offerPhotos";
import styles from "./MarketOfferDetail.module.css";

export default function OfferGallery({ offer, canEdit, panelClass }) {
  const titleId = useId();
  const [photos, setPhotos] = useState(offer.photos ?? []);
  const [loading, setLoading] = useState(canEdit);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!canEdit) return;
    let active = true;
    readOfferPhotos(offer.id).then((stored) => {
      if (active) setPhotos(stored);
    }).catch(() => {
      if (active) setNotice("Не вдалося завантажити фото з браузера.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [offer.id, canEdit]);

  async function upload(event) {
    const input = event.currentTarget;
    const files = Array.from(input.files);
    if (!files.length) return;
    input.value = "";
    setBusy(true);
    setNotice("");
    try {
      setPhotos(await addOfferPhotos(offer.id, files));
      setNotice("Фото додано до галереї.");
    } catch (error) {
      setNotice(error instanceof Error && !(error instanceof DOMException) ? error.message : "Не вдалося зберегти фото в браузері.");
    } finally {
      setBusy(false);
    }
  }

  const heading = <h2 id={titleId}>Фотографії</h2>;
  return (
    <section className={panelClass} aria-labelledby={titleId}>
      {photos.length ? (
        <PhotoStrip id={`${titleId}-gallery`} heading={heading} photos={photos} name={offer.name} />
      ) : (
        <>
          {heading}
          <p className={styles.emptyGallery}>{loading ? "Завантажуємо фото…" : "До цієї пропозиції ще не додали фото."}</p>
        </>
      )}
      {canEdit && (
        <label className={styles.upload}>
          <span>{loading ? "Завантажуємо фото…" : busy ? "Зберігаємо фото…" : `Додати фото (${photos.length}/${maxOfferPhotos})`}</span>
          <input type="file" accept={offerPhotoTypes} multiple onChange={upload} disabled={loading || busy || photos.length >= maxOfferPhotos} />
        </label>
      )}
      {notice && <p className={styles.galleryNotice} role="status">{notice}</p>}
    </section>
  );
}
