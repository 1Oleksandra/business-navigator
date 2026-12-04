import { Link } from 'react-router-dom';
import styles from './HomePreview.module.css';

export default function PreviewCard({ to, title, meta, description, tags, image, mark, action }) {
  return (
    <article className={styles.card}>
      <Link className={styles.cardLink} to={to} aria-label={title} />
      {image
        ? <img className={styles.mark} src={image} alt="" loading="lazy" decoding="async" />
        : <span className={styles.mark} aria-hidden="true">{mark}</span>}
      <div className={styles.cardBody}>
        <h3>{title}</h3>
        {meta && <p className={styles.meta}>{meta}</p>}
        {description && <p className={styles.description}>{description}</p>}
        {tags?.length > 0 && <ul className={styles.tags} role="list">{tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>}
        {action}
      </div>
    </article>
  );
}
