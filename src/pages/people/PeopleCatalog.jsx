import { useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { workFormats } from "../../../shared/partners.js";
import { locationText, matchesLocation, readLocationParams, setLocationParams } from "../../../shared/locations.js";
import { people } from "../../data/homeCatalog";
import MessageDraft from "../../components/shared/MessageDraft";
import LocationFilters from "../../components/shared/LocationFilters";
import AddVacancyDialog from "./AddVacancyDialog";
import styles from "./PeopleCatalog.module.css";

const savedKey = "bn-saved-people";
const skills = [...new Set(people.flatMap((person) => person.skills))].sort((a, b) => a.localeCompare(b, "uk"));
const hiringTips = [
  ["Опишіть роль конкретно", "Назвіть основні обов’язки, формат роботи й очікуваний результат перших місяців."],
  ["Відокремте обов’язкові навички", "Зазначте, які навички потрібні з першого дня, а яких можна набути під час роботи."],
  ["Пишіть із конкретною пропозицією", "Поясніть, що зацікавило вас у досвіді кандидата, і запропонуйте наступний крок."],
];

function readSaved() {
  try {
    const saved = JSON.parse(localStorage.getItem(savedKey) ?? "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function CandidateCard({ person, saved, onSave }) {
  const { search } = useLocation();
  const headingId = `person-${person.id}-title`;
  return (
    <article id={`person-${person.id}`} className={styles.card} aria-labelledby={headingId}>
      <div className={styles.identity}>
        <Link className={styles.resumeLink} to={`/people/${person.id}`} state={{ catalogSearch: search }} aria-label={`Відкрити резюме — ${person.name}`}>
          <img src={person.image} alt="" width="76" height="76" loading="lazy" decoding="async" />
        </Link>
        <div>
          <h3 id={headingId}>{person.name}</h3>
          <p className={styles.role} lang="en">{person.role}</p>
          <p className={styles.city}>{locationText(person)}</p>
        </div>
        <button type="button" className={styles.button} aria-pressed={saved} onClick={() => onSave(person.id)}>
          {saved ? "Збережено" : "Зберегти"}
        </button>
      </div>
      <p className={styles.bio}>{person.bio}</p>
      <p className={styles.pitch}>{person.pitch}</p>
      <ul className={styles.skills} aria-label="Навички" role="list">
        {person.skills.map((skill) => <li key={skill}>{skill}</li>)}
      </ul>
      <div className={styles.footer}>
        <ul className={styles.facts} role="list">
          <li>{person.experience} років досвіду</li>
          <li>{workFormats[person.format]}</li>
          <li>{person.engagement}</li>
        </ul>
        <MessageDraft subject={person} buttonClassName={`${styles.button} ${styles.primary}`} />
      </div>
    </article>
  );
}

export default function PeopleCatalog() {
  const vacancyDialog = useRef(null);
  const [params, setParams] = useSearchParams();
  const [saved, setSaved] = useState(readSaved);
  const query = params.get("q") ?? "";
  const location = readLocationParams(params);
  const skill = params.get("skill") ?? "";
  const format = params.get("format") ?? "";
  const onlySaved = params.get("saved") === "1";
  const words = query.toLocaleLowerCase("uk").split(/\s+/).filter(Boolean);
  const matches = people.filter((person) => {
    const text = [person.name, person.role, locationText(person), person.bio, person.pitch, ...person.skills].join(" ").toLocaleLowerCase("uk");
    return matchesLocation(person, location) && (!skill || person.skills.includes(skill))
      && (!format || person.format === format) && (!onlySaved || saved.includes(person.id))
      && words.every((word) => text.includes(word));
  });

  function filter(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  }

  function toggleSaved(id) {
    const next = saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id];
    setSaved(next);
    try {
      localStorage.setItem(savedKey, JSON.stringify(next));
    } catch {
      // Keep the current view usable when browser storage is unavailable.
    }
  }

  return (
    <section id="network-people-title" className={`${styles.section} container`} aria-labelledby="candidate-results-title">
      <form className={`${styles.search} filter-stack`} role="search" aria-label="Пошук фахівців" onSubmit={(event) => {
        event.preventDefault();
        filter("q", new FormData(event.currentTarget).get("q").trim());
      }}>
        <label className={styles.keyword}>
          Ім’я, роль або навичка
          <input key={query} name="q" type="search" defaultValue={query} maxLength={100} placeholder="Наприклад, Product Designer або Figma" />
        </label>
        <LocationFilters entries={people} value={location} onChange={(next) => setParams(setLocationParams(params, next))} />
        <label>
          Навичка
          <select value={skill} onChange={(event) => filter("skill", event.target.value)}>
            <option value="">Усі навички</option>
            {skills.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label>
          Формат роботи
          <select value={format} onChange={(event) => filter("format", event.target.value)}>
            <option value="">Усі формати</option>
            {Object.entries(workFormats).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <button type="submit" className={`${styles.button} ${styles.primary}`}>Знайти</button>
      </form>

      <div className={styles.layout}>
        <aside className={styles.sidebar} aria-label="Вакансії й поради з найму">
          <div className={styles.addCard}>
            <button type="button" className={`${styles.button} ${styles.add}`} aria-haspopup="dialog" onClick={() => vacancyDialog.current.showModal()}>
              Додати вакансію
            </button>
            <p>Опишіть посаду й умови роботи. Вакансія збережеться в цьому браузері.</p>
          </div>
          <section className={styles.tips} aria-labelledby="hiring-tips-title">
            <h2 id="hiring-tips-title">Поради з пошуку працівників</h2>
            {hiringTips.map(([title, description]) => (
              <details key={title}>
                <summary>{title}</summary>
                <p>{description}</p>
              </details>
            ))}
          </section>
        </aside>
        <div className={styles.catalog}>
          <div className={`${styles.results} filter-stack`}>
            <div>
              <h2 id="candidate-results-title">Каталог фахівців</h2>
              <p role="status">Знайдено: {matches.length} · Демонстраційні профілі</p>
            </div>
            <button type="button" className={styles.button} aria-pressed={onlySaved} onClick={() => filter("saved", onlySaved ? "" : "1")}>
              Збережені{saved.length ? ` · ${saved.length}` : ""}
            </button>
          </div>
          <div className={styles.list}>
            {matches.map((person) => <CandidateCard key={person.id} person={person} saved={saved.includes(person.id)} onSave={toggleSaved} />)}
            {matches.length === 0 && (
              <div className={styles.card}>
                <p className={styles.bio}>За цими умовами профілів немає.</p>
                <button type="button" className={styles.button} onClick={() => setParams({})}>Скинути фільтри</button>
              </div>
            )}
          </div>
        </div>
      </div>
      <AddVacancyDialog dialogRef={vacancyDialog} />
    </section>
  );
}
