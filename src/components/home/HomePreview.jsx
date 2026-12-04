import { Link } from "react-router-dom";
import { sections } from "../../pages/sections";
import styles from "./HomePreview.module.css";

export default function HomePreview({ sectionId, id, subtitle, links, children }) {
  const section = sections.find(({ id }) => id === sectionId);
  return (
    <section className={styles.section} aria-labelledby={id} style={{ "--preview-accent": section.color }}>
      <div className="container">
        <div className={styles.heading}>
          <div>
            <h2 id={id}>{section.title}</h2>
            <p>{subtitle}</p>
          </div>
          <div className={styles.links}>
            {links.map(([label, to], index) => <Link key={to} className={index === 0 ? styles.primary : styles.secondary} to={to}>{label}</Link>)}
          </div>
        </div>
        {children}
      </div>
    </section>
  );
}
