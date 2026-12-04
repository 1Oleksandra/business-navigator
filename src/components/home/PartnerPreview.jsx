import { locationText } from "../../../shared/locations.js";
import { listingTypes, workFormats } from "../../../shared/partners.js";
import HomePreview from "./HomePreview";
import PreviewCard from "./PreviewCard";
import styles from "./HomePreview.module.css";

export default function PartnerPreview({ posts, unavailable }) {
  return (
    <HomePreview sectionId="partners" id="home-partners-title" subtitle="Компанії та запити на співпрацю"
      links={[["Усі партнери", "/partners"], ["Опублікувати запит", "/partners?panel=publish#partner-board-title"]]}>
      {posts.length > 0 ? (
        <div className={styles.grid}>
          {posts.slice(0, 4).map((post) => {
            const company = post.type === "company";
            return <PreviewCard key={post.id} title={company ? post.author : post.title} to={`/partners/${post.id}`}
              mark={post.author.slice(0, 2).toUpperCase()}
              meta={[company ? post.title : listingTypes[post.type], company ? "" : post.author, locationText(post), workFormats[post.format]].filter(Boolean).join(" · ")}
              description={post.description} tags={post.skills.slice(0, 3)} />;
          })}
        </div>
      ) : <p className={styles.status} role="status">{unavailable ? "Оголошення тимчасово недоступні." : "Завантажуємо партнерів…"}</p>}
    </HomePreview>
  );
}
