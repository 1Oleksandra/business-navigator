import { useEffect, useRef } from "react";
import CardSlider from "./CardSlider";
import styles from "./PhotoStrip.module.css";

function Photo({ photo, alt }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!(photo instanceof Blob)) return;
    const source = URL.createObjectURL(photo);
    ref.current.src = source;
    return () => URL.revokeObjectURL(source);
  }, [photo]);

  if (typeof photo === "string" || photo instanceof Blob) {
    return <img ref={ref} src={typeof photo === "string" ? photo : undefined} alt={alt} />;
  }

  return (
    <div className={styles.sampleFrame}>
      <span className={styles.samplePhoto} role="img" aria-label={photo.alt}
        style={{ backgroundImage: `url(${photo.src})`, backgroundPosition: photo.side }} />
    </div>
  );
}

export default function PhotoStrip({ id, heading, photos, name }) {
  return (
    <CardSlider key={photos.length} id={id} heading={heading} previousLabel="Попереднє фото"
      nextLabel="Наступне фото" trackClassName={styles.track}>
      {photos.map((photo, index) => (
        <Photo key={index} photo={photo} alt={`${name} — фото ${index + 1} з ${photos.length}`} />
      ))}
    </CardSlider>
  );
}
