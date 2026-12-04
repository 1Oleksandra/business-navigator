import { locationText } from "../../../shared/locations.js";
import { examples, offerTypes, readOffers } from "../../data/offers";
import HomePreview from "./HomePreview";
import PreviewCard from "./PreviewCard";
import styles from "./HomePreview.module.css";

export default function ProductsServices() {
  const offers = [...readOffers(), ...examples];
  return (
    <HomePreview sectionId="market" id="products-services-title" subtitle="Пропозиції для вашої роботи й бізнесу"
      links={[["До каталогу", "/market"], ["Додати товар або послугу", "/market?panel=add#products-services-title"]]}>
      <div className={styles.grid}>
        {offers.slice(0, 4).map((offer) => (
          <PreviewCard key={offer.id} to={`/market/${offer.id}`} title={offer.name}
            mark={offer.type === "product" ? "Т" : "П"}
            meta={[offerTypes[offer.type], locationText(offer), offer.price].filter(Boolean).join(" · ")}
            description={offer.description} tags={offer.tags} />
        ))}
      </div>
    </HomePreview>
  );
}
