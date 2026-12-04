import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import SearchFilter from "../header/SearchFilter";
import { emptyLocation } from "../../../shared/locations.js";
import LocationFilters from "../shared/LocationFilters";
import { categories, searchCatalog, searchLocations } from "./searchCatalog";
import styles from "./HomeSearch.module.css";

export default function HomeSearch({ partnerPosts }) {
  const [category, setCategory] = useState(categories[0]);
  const [location, setLocation] = useState(emptyLocation);
  const [results, setResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const requestRef = useRef(null);

  useEffect(() => () => requestRef.current?.abort(), []);

  async function submit(event) {
    event.preventDefault();
    const query = new FormData(event.currentTarget).get("query").trim();
    requestRef.current?.abort();
    const request = new AbortController();
    requestRef.current = request;
    setSearching(true);
    const result = await searchCatalog({ query, category, ...location }, request.signal);
    if (!request.signal.aborted) {
      setResults(result);
      setSearching(false);
    }
  }

  return (
    <div className={styles.search} id="site-search">
      <form className={`${styles.form} filter-stack`} role="search" aria-label="Пошук у BusinessNavigator" onSubmit={submit}>
        <label className={styles.query}>
          <span>Що шукаєте?</span>
          <input
            type="search"
            name="query"
            placeholder="Посада, товар, навичка або компанія"
            maxLength={120}
          />
        </label>
        <SearchFilter label="Категорія пошуку" options={categories} value={category} onChange={setCategory} />
        <LocationFilters entries={[...searchLocations(), ...partnerPosts, ...(results?.partnerLocations ?? [])]} includeDirectory value={location} onChange={setLocation} />
        <button type="submit" className={styles.submit}>Знайти</button>
      </form>

      {searching && <p className={styles.notice} role="status">Шукаємо…</p>}
      {!searching && results && (
        <div className={styles.results} aria-label="Результати пошуку">
          <p className={styles.notice} role="status">
            {results.entries.length ? `Збігів знайдено: ${results.entries.length}` : "За цим запитом нічого не знайдено."}
          </p>
          {results.partnersUnavailable && <p className={styles.notice}>Оголошення про співпрацю зараз недоступні.</p>}
          <ul role="list">
            {results.entries.slice(0, 12).map(({ title, detail, place, category: entryCategory, to }, index) => (
              <li key={`${to}-${title}-${index}`}>
                <Link to={to}><strong>{title}</strong><span>{[entryCategory, detail, place].filter(Boolean).join(" · ")}</span></Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
