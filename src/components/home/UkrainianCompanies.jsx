import { companies } from "../../data/homeCatalog";
import { useRef } from "react";
import styles from "../../style/Home/UkrainianCompanies.module.css";

function CompanyCard({ company }) {
  const dialogRef = useRef(null);
  const profileId = `company-profile-${company.domain}`;
  const website = `https://${company.domain}${company.path ?? "/"}`;

  return (
    <article className={styles.card}>
      <div className={styles.cardTop}>
        <span className={styles.monogram} data-tone={company.tone} aria-hidden="true">
          {company.initials}
        </span>
        <span className={styles.category}>{company.category}</span>
      </div>

      <h3>{company.name}</h3>
      <p className={styles.city}>{company.city}</p>
      <p className={styles.description}>{company.description}</p>

      <div className={styles.cardFooter}>
        <a href={website} aria-label={`Сайт компанії ${company.name}`}>
          {company.domain}
        </a>
        <button
          type="button"
          aria-label={`Профіль компанії ${company.name}`}
          aria-haspopup="dialog"
          onClick={() => dialogRef.current.showModal()}
        >
          Профіль
        </button>
      </div>

      <dialog className={styles.dialog} ref={dialogRef} aria-labelledby={profileId}>
        <form method="dialog" className={styles.closeForm}>
          <button type="submit" aria-label="Закрити профіль">×</button>
        </form>
        <span className={styles.category}>{company.category}</span>
        <h3 id={profileId}>{company.name}</h3>
        <p className={styles.city}>{company.city}</p>
        <p className={styles.description}>{company.profile}</p>
        <a className={styles.website} href={website}>
          Відкрити сайт
        </a>
      </dialog>
    </article>
  );
}

export default function UkrainianCompanies() {
  return (
    <section className={`${styles.companies} container`} aria-labelledby="ukrainian-companies-title">
      <h2 id="ukrainian-companies-title">Українські компанії, якими пишаємося</h2>
      <p className={styles.intro}>
        Від логістики й банкінгу до технологій та електронної торгівлі.
        Знайомтеся з компаніями, чиїми продуктами й послугами користуються в Україні та за її межами.
      </p>

      <div className={styles.grid}>
        {companies.map((company) => <CompanyCard key={company.domain} company={company} />)}
      </div>
    </section>
  );
}
