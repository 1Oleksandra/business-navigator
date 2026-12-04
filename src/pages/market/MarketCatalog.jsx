import { useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { examples, offerTypes, readOffers } from "../../data/offers";
import { locationText, matchesLocation, readLocationParams, setLocationParams } from "../../../shared/locations.js";
import AddOfferDialog from "../../components/shared/AddOfferDialog";
import LocationFilters from "../../components/shared/LocationFilters";
import illustrationStyles from "../../style/Home/ProductsServices.module.css";
import useRouteDialog from "../../components/shared/useRouteDialog";
import MarketOfferDetail from "./MarketOfferDetail";
import styles from "./MarketCatalog.module.css";

const filters = [["", "Усі"], ["product", "Товари"], ["service", "Послуги"]];
const savedKey = "bn-saved-market-offers";
const normalize = (value) => value.toLocaleLowerCase("uk").replace(/[’ʼ]/g, "'");

function readSaved() {
  try {
    const ids = JSON.parse(localStorage.getItem(savedKey) ?? "[]");
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
}

function OfferContent({ offer, saved, onSave }) {
  const place = locationText(offer);
  return (
    <>
      <div className={styles.identity}>
        <span className={styles.tile} data-type={offer.type} aria-hidden="true">
          <span className={`${illustrationStyles.illustrationObject} ${offer.type === "product" ? illustrationStyles.parcel : illustrationStyles.bag}`} />
        </span>
        <div>
          <p className={styles.type}>{offerTypes[offer.type]}{offer.example && " · Приклад"}</p>
          <h3>{offer.name}</h3>
          {place && <p className={styles.country}>{place}</p>}
        </div>
        <button className={`${styles.button} ${styles.save}`} type="button" onClick={() => onSave(offer.id)} aria-pressed={saved}>
          {saved ? "Збережено" : "Зберегти"}
        </button>
      </div>
      <p className={styles.description}>{offer.description}</p>
      {offer.tags?.length > 0 && (
        <ul className={styles.tags} role="list">
          {offer.tags.map((tag) => <li key={tag}>{tag}</li>)}
        </ul>
      )}
      <p className={styles.facts}>{offer.price || "Ціну не вказано"}</p>
    </>
  );
}

export default function MarketCatalog() {
  const { offerId } = useParams();
  const [params, setParams] = useSearchParams();
  const [offers, setOffers] = useState(readOffers);
  const [saved, setSaved] = useState(readSaved);
  const [status, setStatus] = useState("");
  const addDialog = useRef(null);
  useRouteDialog("add", addDialog);
  const query = params.get("q") ?? "";
  const location = readLocationParams(params);
  const type = params.get("type") ?? "";
  const onlySaved = params.get("saved") === "1";
  const browseParams = new URLSearchParams(params);
  browseParams.delete("panel");
  const browseSearch = browseParams.toString();
  const entries = [...offers, ...examples.map((offer) => ({ ...offer, example: true }))];
  const selectedOffer = entries.find(({ id }) => id === offerId);
  const words = normalize(query).split(/\s+/).filter(Boolean);
  const results = entries.filter((offer) => {
    const content = normalize([offer.name, offer.description, locationText(offer), ...(offer.tags ?? [])].join(" "));
    return (!type || type === offer.type) && matchesLocation(offer, location) && (!onlySaved || saved.includes(offer.id))
      && words.every((word) => content.includes(word));
  });

  function search(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const next = new URLSearchParams(browseParams);
    const value = values.get("q").trim();
    if (value) next.set("q", value);
    else next.delete("q");
    setParams(next);
  }

  function filter(key, value) {
    const next = new URLSearchParams(browseParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  }

  function toggleSave(id) {
    const next = saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id];
    setSaved(next);
    try {
      localStorage.setItem(savedKey, JSON.stringify(next));
    } catch {
      // Saving still works for the current view.
    }
  }

  function onAdd(offer, saved) {
    setOffers((current) => [offer, ...current]);
    setParams({}, { replace: true });
    setStatus(saved ? "Пропозицію збережено в цьому браузері." : "Пропозиція доступна до перезавантаження сторінки.");
  }

  if (offerId) {
    return <MarketOfferDetail offer={selectedOffer} catalogSearch={browseSearch} saved={saved.includes(offerId)} onSave={toggleSave} />;
  }

  return (
    <section className={`${styles.section} container`} id="products-services-title" aria-label="Каталог товарів і послуг">
      <form className={`${styles.search} filter-stack`} role="search" aria-label="Пошук товарів і послуг" onSubmit={search}>
        <label className={styles.keyword}>Що шукаєте?
          <input key={query} name="q" type="search" defaultValue={query} placeholder="Товар, послуга або категорія" />
        </label>
        <LocationFilters entries={entries} value={location} onChange={(next) => setParams(setLocationParams(params, next))} />
        <button className={`${styles.button} ${styles.primary}`} type="submit">Знайти</button>
      </form>
      <div className={`${styles.filters} filter-stack`} role="group" aria-label="Тип пропозиції">
        {filters.map(([value, label]) => (
          <button key={label} className={styles.button} type="button" aria-pressed={type === value} onClick={() => filter("type", value)}>{label}</button>
        ))}
        <button className={styles.button} type="button" aria-pressed={onlySaved} onClick={() => filter("saved", onlySaved ? "" : "1")}>Збережені</button>
      </div>
      <div className={styles.layout}>
        <aside className={styles.sidebar} aria-label="Додавання пропозицій і поради для продажів">
          <div className={styles.addCard}>
            <button className={`${styles.button} ${styles.add}`} type="button" aria-haspopup="dialog" onClick={() => addDialog.current.showModal()}>
              Додати товар або послугу
            </button>
            <p>Пропозиція зберігається в цьому браузері.</p>
          </div>
          <section className={styles.card} aria-labelledby="market-tips-title">
            <h2 id="market-tips-title">Корисно для продажів</h2>
            <details>
              <summary>Як знайти перших клієнтів</summary>
              <p>Почніть із бізнес-спільнот своєї ніші. Покажіть один конкретний приклад роботи та вкажіть, як замовити.</p>
            </details>
            <details>
              <summary>Що написати в пропозиції</summary>
              <p>Вкажіть, що входить у ціну, строки виконання або доставки та для кого призначена пропозиція.</p>
            </details>
          </section>
        </aside>
        <div className={styles.results}>
          <div className={styles.resultHead}>
            <h2>Пропозиції</h2>
            <p role="status">Знайдено {results.length}</p>
          </div>
          <p className={styles.status} role="status">{status}</p>
          <div className={styles.list}>
            {results.map((offer) => (
              <article className={styles.card} key={offer.id}>
                <Link className={styles.offerLink} to={{ pathname: `/market/${offer.id}`, search: browseSearch }} aria-label={`Переглянути пропозицію: ${offer.name}`} />
                <OfferContent offer={offer} saved={saved.includes(offer.id)} onSave={toggleSave} />
              </article>
            ))}
            {results.length === 0 && (
              <div className={styles.card}>
                <h3>Пропозицій за цими умовами немає</h3>
                <p className={styles.description}>Змініть запит або скиньте фільтри.</p>
                <button className={styles.button} type="button" onClick={() => setParams({})}>Скинути фільтри</button>
              </div>
            )}
          </div>
        </div>
      </div>
      <AddOfferDialog dialogRef={addDialog} onAdd={onAdd} />
    </section>
  );
}
