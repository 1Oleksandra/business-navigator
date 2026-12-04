import { Link } from "react-router-dom";
import { locationText } from "../../../shared/locations.js";
import { offerTypes } from "../../data/offers";
import MessageDraft from "../../components/shared/MessageDraft";
import illustrations from "../../style/Home/ProductsServices.module.css";
import layout from "../people/PersonResume.module.css";
import OfferGallery from "./OfferGallery";
import styles from "./MarketOfferDetail.module.css";

export default function MarketOfferDetail({ offer, catalogSearch, saved, onSave }) {
  const place = offer && locationText(offer);
  const price = offer?.price || "Ціну не вказано";
  const draftDescription = "Чернетку можна зберегти в цьому браузері. Надсилання автору поки недоступне.";

  return (
    <section className={`${layout.page} ${styles.page} container`} aria-labelledby="offer-title">
      <Link className={layout.back} to={{ pathname: "/market", search: catalogSearch }}>До каталогу товарів і послуг</Link>
      {!offer ? (
        <div className={layout.panel}><h1 id="offer-title">Пропозицію не знайдено</h1></div>
      ) : (
        <>
          <header className={layout.intro}>
            <div className={`${layout.portrait} ${styles.cover}`} data-type={offer.type} aria-hidden="true">
              <span className={`${illustrations.illustrationObject} ${offer.type === "product" ? illustrations.parcel : illustrations.bag}`} />
            </div>
            <div>
              <p className={layout.caption}>{offerTypes[offer.type]}{offer.example && " · Демонстраційна пропозиція"}</p>
              <h1 id="offer-title">{offer.name}</h1>
              <ul className={layout.facts} role="list">
                <li>{price}</li>
                {place && <li>{place}</li>}
              </ul>
            </div>
          </header>
          <div className={layout.layout}>
            <div className={layout.content}>
              <OfferGallery key={offer.id} offer={offer} canEdit={!offer.example} panelClass={layout.panel} />
              <section className={layout.panel} aria-labelledby="offer-description">
                <h2 id="offer-description">{offer.type === "product" ? "Про товар" : "Про послугу"}</h2>
                <p>{offer.description}</p>
                {offer.details && <p className={styles.details}>{offer.details}</p>}
              </section>
              {offer.tags?.length > 0 && (
                <section className={layout.panel} aria-labelledby="offer-tags">
                  <h2 id="offer-tags">Категорії</h2>
                  <ul className={layout.skills} role="list">
                    {offer.tags.map((tag) => <li key={tag}>{tag}</li>)}
                  </ul>
                </section>
              )}
            </div>
            <aside key={offer.id} className={layout.sidebar} aria-label="Ціна та дії">
              <section className={`${layout.panel} ${layout.actions}`} aria-labelledby="offer-conditions">
                <h2 id="offer-conditions">Ціна й умови</h2>
                <p className={layout.pitch}>{price}</p>
                {place && <p>{place}</p>}
                <button className={`${layout.button} ${layout.primary}`} type="button" aria-pressed={saved} onClick={() => onSave(offer.id)}>
                  {saved ? "Збережено" : "Зберегти пропозицію"}
                </button>
                <MessageDraft subject={offer} draftId={`offer-${offer.id}`} label="Написати автору" description={draftDescription} buttonClassName={layout.button} />
                <MessageDraft subject={offer} draftId={`offer-${offer.id}`} kind="collaboration" description={draftDescription} buttonClassName={layout.button} />
              </section>
            </aside>
          </div>
        </>
      )}
    </section>
  );
}
