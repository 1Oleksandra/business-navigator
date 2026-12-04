import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { workFormats } from "../../../shared/partners.js";
import { locationText, matchesLocation, readLocationParams, setLocationParams } from "../../../shared/locations.js";
import LocationFilters from "../../components/shared/LocationFilters";
import { getCareerListings } from "../../data/jobs";
import CareerSidebar from "./CareerSidebar";
import CareerListingDetail from "./CareerListingDetail";
import styles from "./CareerCatalog.module.css";

const storageKey = "bn-saved-career-listings";
const typeLabels = { vacancy: "Вакансія", project: "Проєкт" };
const typeFilters = [
  { value: "", label: "Усі оголошення" },
  { value: "vacancy", label: "Вакансії" },
  { value: "project", label: "Проєкти" },
];

const sortOptions = [
  { value: "", label: "Найновіші" },
  { value: "relevant", label: "Найрелевантніші" },
];

function relevance(item, words) {
  const fields = [
    [item.title, 5], [item.tags.join(" "), 4], [item.company, 3], [item.description, 1],
  ];
  return fields.reduce((score, [field, weight]) => {
    const text = field.toLocaleLowerCase("uk");
    return score + words.filter((word) => text.includes(word)).length * weight;
  }, 0);
}

function readSaved() {
  try {
    const ids = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
}

function Tags({ tags }) {
  return <ul className={styles.tags} aria-label="Навички" role="list">{tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>;
}

function ListingMeta({ item }) {
  const place = locationText(item);
  return (
    <div className={styles.meta}>
      <span>{item.company}</span>
      {place && <span>{place}</span>}
      {item.format && <span>{workFormats[item.format]}</span>}
      <span>{typeLabels[item.type]}</span>
    </div>
  );
}

function SaveButton({ item, saved, toggleSaved }) {
  return (
    <button type="button" className={styles.action} aria-pressed={saved} onClick={() => toggleSaved(item.id)}>
      {saved ? "Збережено" : "Зберегти"}
    </button>
  );
}

function ListingCard({ item, to, saved, toggleSaved }) {
  return (
    <article className={styles.card}>
      <div className={styles.cardHeader}>
        <div>
          <h3><Link className={styles.cardLink} to={to}>{item.title}</Link></h3>
          <ListingMeta item={item} />
        </div>
        <SaveButton item={item} saved={saved} toggleSaved={toggleSaved} />
      </div>
      <p className={styles.description}>{item.description}</p>
      <Tags tags={item.tags} />
      <span className={styles.details} aria-hidden="true">Детальніше</span>
    </article>
  );
}

export default function CareerCatalog() {
  const { jobId } = useParams();
  const [params, setParams] = useSearchParams();
  const [savedIds, setSavedIds] = useState(readSaved);
  const careerListings = getCareerListings();
  const query = params.get("q") ?? "";
  const type = params.get("type") ?? "";
  const format = params.get("format") ?? "";
  const location = readLocationParams(params);
  const onlySaved = params.get("saved") === "1";
  const sort = params.get("sort") === "relevant" ? "relevant" : "";
  const words = query.toLocaleLowerCase("uk").split(/\s+/).filter(Boolean);
  const matching = careerListings.filter((item) => {
    const content = [item.title, item.company, item.description, locationText(item), ...item.tags].join(" ").toLocaleLowerCase("uk");
    return (!type || item.type === type) && (!format || item.format === format) && matchesLocation(item, location)
      && (!onlySaved || savedIds.includes(item.id)) && words.every((word) => content.includes(word));
  }).sort((first, second) => {
    const newest = second.postedAt.localeCompare(first.postedAt);
    return (sort === "relevant" ? relevance(second, words) - relevance(first, words) : 0) || newest;
  });

  function filter(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  }

  function toggleSaved(id) {
    const next = savedIds.includes(id) ? savedIds.filter((savedId) => savedId !== id) : [...savedIds, id];
    setSavedIds(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Keep the current session usable when browser storage is unavailable.
    }
  }

  const search = params.toString();

  if (jobId) {
    return <CareerListingDetail key={jobId} item={careerListings.find((item) => item.id === jobId)}
      returnTo={{ pathname: "/career", search }} saved={savedIds.includes(jobId)} onSave={toggleSaved} />;
  }

  return (
    <section className={`${styles.catalog} container`} id="top-jobs-title" aria-labelledby="career-catalog-title">
      <form className={`${styles.search} filter-stack`} role="search" aria-label="Пошук вакансій і проєктів" onSubmit={(event) => {
        event.preventDefault();
        filter("q", new FormData(event.currentTarget).get("q").trim());
      }}>
        <label className={styles.keyword}>
          Посада, компанія або навичка
          <input key={query} name="q" type="search" defaultValue={query} placeholder="Наприклад, React або дизайнер" maxLength={100} />
        </label>
        <label className={styles.format}>
          Формат роботи
          <select value={format} onChange={(event) => filter("format", event.target.value)}>
            <option value="">Усі формати</option>
            {Object.entries(workFormats).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <LocationFilters entries={careerListings} value={location} onChange={(next) => setParams(setLocationParams(params, next))} />
        <button className={`${styles.action} ${styles.primary}`} type="submit">Знайти</button>
      </form>

      <div className={`${styles.filters} filter-stack`} role="group" aria-label="Фільтри оголошень">
        {typeFilters.map(({ value, label }) => (
          <button className={styles.action} type="button" key={value} aria-pressed={type === value} onClick={() => filter("type", value)}>{label}</button>
        ))}
        <button className={styles.action} type="button" aria-pressed={onlySaved} onClick={() => filter("saved", onlySaved ? "" : "1")}>
          Збережені{savedIds.length > 0 && ` · ${savedIds.length}`}
        </button>
      </div>

      <div className={styles.layout}>
        <CareerSidebar />
        <div className={styles.results}>
          <div className={styles.resultsHeader}>
            <h2 id="career-catalog-title">Оголошення</h2>
            <span role="status">Знайдено: {matching.length}</span>
            <div className={`${styles.sort} filter-stack`} role="group" aria-label="Сортування оголошень">
              {sortOptions.map(({ value, label }) => (
                <button className={styles.action} type="button" key={value} aria-pressed={sort === value}
                  onClick={() => filter("sort", value)}>{label}</button>
              ))}
            </div>
          </div>
          {matching.length ? (
            <div className={styles.list}>
              {matching.map((item) => (
                <ListingCard key={item.id} item={item} to={{ pathname: `/career/${item.id}`, search }}
                  saved={savedIds.includes(item.id)} toggleSaved={toggleSaved} />
              ))}
            </div>
          ) : (
            <div className={styles.empty}>
              <p>{onlySaved ? "Серед збережених немає оголошень за цими умовами." : "За цими умовами оголошень немає."}</p>
              <button className={styles.action} type="button" onClick={() => setParams({})}>Скинути фільтри</button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
