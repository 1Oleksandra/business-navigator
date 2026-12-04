import { Link } from "react-router-dom";
import { locationText } from "../../../shared/locations.js";
import { workFormats } from "../../../shared/partners.js";
import MessageDraft from "../../components/shared/MessageDraft";
import layout from "../people/PersonResume.module.css";
import styles from "./CareerListingDetail.module.css";

function ListPanel({ id, heading, items }) {
  if (!items.length) return null;

  return (
    <section className={layout.panel} aria-labelledby={id}>
      <h2 id={id}>{heading}</h2>
      <ul className={layout.tasks} role="list">
        {items.map((line) => <li key={line}>{line}</li>)}
      </ul>
    </section>
  );
}

export default function CareerListingDetail({ item, returnTo, saved, onSave }) {
  const isProject = item?.type === "project";
  const company = item?.employer;
  const place = item && locationText(item);
  const actions = `${layout.panel} ${layout.actions}`;
  const draftDescription = item?.local ? "Чернетка зберігається в цьому браузері."
    : "Це демонстраційне оголошення. Чернетку можна зберегти в цьому браузері.";

  return (
    <section className={`${layout.page} ${styles.page} container`} aria-labelledby="career-listing-title">
      <Link className={layout.back} to={returnTo}>До списку оголошень</Link>
      {!item ? (
        <div className={layout.panel}>
          <h1 id="career-listing-title">Оголошення не знайдено</h1>
        </div>
      ) : (
        <>
          <header className={layout.intro}>
            {company?.logo ? <img className={`${layout.portrait} ${styles.mark}`} src={company.logo} alt="" width="124" height="124" /> : (
              <span className={`${layout.portrait} ${styles.mark}`} aria-hidden="true">
                {company?.initials ?? item.company.slice(0, 2)}
              </span>
            )}
            <div className={styles.identity}>
              <p className={layout.caption}>{item.local ? "Вакансія з цього браузера" : isProject ? "Демонстраційний проєкт" : "Демонстраційна вакансія"}</p>
              <h1 id="career-listing-title">{item.title}</h1>
              <p className={layout.role}>{item.company}</p>
              {(place || item.format) && (
                <ul className={layout.facts} role="list">
                  {place && <li>{place}</li>}
                  {item.format && <li>{workFormats[item.format]}</li>}
                </ul>
              )}
            </div>
          </header>
          <div className={layout.layout}>
            <div className={layout.content}>
              <section className={layout.panel} aria-labelledby="career-listing-description">
                <h2 id="career-listing-description">{isProject ? "Про проєкт" : "Про вакансію"}</h2>
                <p>{item.description}</p>
              </section>
              <ListPanel id="career-listing-responsibilities" heading="Що потрібно робити" items={item.responsibilities} />
              <ListPanel id="career-listing-requirements" heading="Що знадобиться" items={item.requirements} />
              {item.tags.length > 0 && <section className={layout.panel} aria-labelledby="career-listing-skills">
                <h2 id="career-listing-skills">Навички</h2>
                <ul className={layout.skills} role="list">
                  {item.tags.map((tag) => <li key={tag}>{tag}</li>)}
                </ul>
              </section>}
            </div>
            <aside className={layout.sidebar} aria-label="Дії та інформація про роботодавця">
              <section className={actions} aria-labelledby="career-listing-actions">
                <h2 id="career-listing-actions">{isProject ? "Долучитися до проєкту" : "Відгук на вакансію"}</h2>
                <MessageDraft subject={{ id: item.id, name: item.title }} draftId={`career-${item.id}`}
                  kind="application" description={draftDescription} buttonClassName={`${layout.button} ${layout.primary}`} />
                <MessageDraft subject={{ id: item.id, name: item.company }} draftId={`career-${item.id}`}
                  kind="employerMessage" description={draftDescription} buttonClassName={layout.button} />
                <button className={layout.button} type="button" aria-pressed={saved} onClick={() => onSave(item.id)}>
                  {saved ? "Збережено" : "Зберегти оголошення"}
                </button>
              </section>
              <section className={layout.panel} aria-labelledby="career-listing-company">
                <h2 id="career-listing-company">{isProject ? "Про команду" : "Про компанію"}</h2>
                <p className={layout.pitch}>{item.company}</p>
                {company?.description && <p>{company.description}</p>}
              </section>
            </aside>
          </div>
        </>
      )}
    </section>
  );
}
