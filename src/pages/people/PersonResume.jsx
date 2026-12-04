import { Link, useLocation, useParams } from "react-router-dom";
import { workFormats } from "../../../shared/partners.js";
import { locationText } from "../../../shared/locations.js";
import { people } from "../../data/homeCatalog";
import { resumes } from "../../data/resumes";
import MessageDraft from "../../components/shared/MessageDraft";
import ResumeContacts from "./ResumeContacts";
import styles from "./PersonResume.module.css";

export default function PersonResume() {
  const { personId } = useParams();
  const { state } = useLocation();
  const person = people.find(({ id }) => id === personId);
  const resume = person && resumes[person.id];
  const catalogLink = { pathname: "/people", search: state?.catalogSearch ?? "" };

  return (
    <section className={`${styles.page} container`} aria-labelledby="resume-title">
      <Link className={styles.back} to={catalogLink}>До каталогу фахівців</Link>
      {resume ? (
        <>
          <header className={styles.intro}>
            <img className={styles.portrait} src={person.image} alt="" width="124" height="124" />
            <div>
              <p className={styles.caption}>Демонстраційне резюме</p>
              <h1 id="resume-title">{person.name}</h1>
              <p className={styles.role} lang="en">{person.role}</p>
              <ul className={styles.facts} role="list">
                <li>{locationText(person)}</li>
                <li>{person.experience} років досвіду</li>
                <li>{workFormats[person.format]}</li>
                <li>{person.engagement}</li>
              </ul>
            </div>
          </header>
          <div className={styles.layout}>
            <div className={styles.content}>
              <section className={styles.panel} aria-labelledby="resume-about">
                <h2 id="resume-about">Про мене</h2>
                <p>{resume.summary}</p>
                <p className={styles.pitch}>{person.pitch}</p>
              </section>
              <section className={styles.panel} aria-labelledby="resume-experience">
                <h2 id="resume-experience">Досвід роботи</h2>
                <ol className={styles.positions}>
                  {resume.positions.map(({ title, context, period, tasks }) => (
                    <li key={title}>
                      <p className={styles.period}>{period}</p>
                      <h3 lang="en">{title}</h3>
                      <p>{context}</p>
                      <ul className={styles.tasks}>
                        {tasks.map((task) => <li key={task}>{task}</li>)}
                      </ul>
                    </li>
                  ))}
                </ol>
              </section>
              <section className={styles.panel} aria-labelledby="resume-skills">
                <h2 id="resume-skills">Навички</h2>
                <ul className={styles.skills} role="list">
                  {person.skills.map((skill) => <li key={skill}>{skill}</li>)}
                </ul>
              </section>
              <section className={styles.panel} aria-labelledby="resume-learning">
                <h2 id="resume-learning">Освіта й мови</h2>
                <p>{resume.learning}</p>
                <p>{resume.languages}</p>
              </section>
            </div>
            <aside className={styles.sidebar} aria-label="Дії та контакти">
              <section className={`${styles.panel} ${styles.actions}`} aria-labelledby="resume-actions" key={`actions-${person.id}`}>
                <h2 id="resume-actions">Зв’язок із фахівцем</h2>
                <MessageDraft subject={person} kind="vacancy" buttonClassName={`${styles.button} ${styles.primary}`} />
                <MessageDraft subject={person} kind="collaboration" buttonClassName={styles.button} />
                <MessageDraft subject={person} label="Написати автору" buttonClassName={styles.button} />
              </section>
              <ResumeContacts key={person.id} person={person} />
            </aside>
          </div>
        </>
      ) : (
        <div className={styles.panel}>
          <h1 id="resume-title">Резюме не знайдено</h1>
          <p>Перегляньте інші профілі в каталозі фахівців.</p>
        </div>
      )}
    </section>
  );
}
