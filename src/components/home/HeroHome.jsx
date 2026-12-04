import { Link } from "react-router-dom";
import { jobs } from "../../data/jobs";
import { people } from "../../data/homeCatalog";
import { sections } from "../../pages/sections";
import HomeSearch from "./HomeSearch";
import styles from "../../style/Home/HeroHome.module.css";

const destinations = [
  ["career", "Вакансії та проєкти"],
  ["market", "Товари й послуги для вашої справи"],
  ["people", "Профілі та резюме фахівців"],
  ["partners", "Компанії та запити на співпрацю"],
];

export default function HeroHome({ partnerPosts }) {
  return (
    <section id="about-platform" className={`${styles.hero} container`} aria-labelledby="hero-title">
      <div className={styles.stage}>
        <div className={styles.copy}>
          <h1 id="hero-title">Знайдіть те, <span>що потрібно</span></h1>
          <p className={styles.description}>
            Професійна мережа для роботи, бізнесу й співпраці по всьому <strong>світу</strong>.
          </p>
          <HomeSearch partnerPosts={partnerPosts} />
        </div>
        <div className={styles.preview} aria-hidden="true">
          <div className={`${styles.device} ${styles.peopleDevice}`}>
            <span className={styles.wordmark}>BusinessNavigator</span>
            <strong>Знайти працівника</strong>
            {people.slice(0, 3).map((person) => (
              <div className={styles.row} key={person.id}>
                <img src={person.image} alt="" />
                <div><b>{person.name}</b><span>{person.role}</span></div>
              </div>
            ))}
          </div>
          <div className={`${styles.device} ${styles.jobDevice}`}>
            <span className={styles.wordmark}>BusinessNavigator</span>
            <strong>Знайти роботу</strong>
            {jobs.slice(0, 3).map((job) => (
              <div className={styles.row} key={job.id}>
                <span className={styles.initials}>{job.company.slice(0, 2).toUpperCase()}</span>
                <div><b>{job.title}</b><span>{job.company}</span></div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <nav className={styles.actions} aria-label="Основні розділи BusinessNavigator">
        {destinations.map(([id, description]) => {
          const section = sections.find((item) => item.id === id);
          return (
            <Link key={id} to={section.path} style={{ "--section-color": section.color }}>
              <strong>{section.title}</strong>
              <span>{description}</span>
            </Link>
          );
        })}
      </nav>
    </section>
  );
}
