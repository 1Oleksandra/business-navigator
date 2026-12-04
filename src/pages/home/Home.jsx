import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import HeroHome from "../../components/home/HeroHome";
import Categories from "../../components/home/Сategories";
import Company from "../../components/header/Company";
import Collaboration from "../../components/home/Collaboration";
import TopJobs from "../../components/home/TopJobs";
import UkrainianCompanies from "../../components/home/UkrainianCompanies";
import BusinessMatchRoute from "../../components/home/BusinessMatchRoute";
import NetworkPeople from "../../components/home/NetworkPeople";
import ProductsServices from "../../components/home/ProductsServices";
import PartnerPreview from "../../components/home/PartnerPreview";
import WorldCities from "../../components/home/WorldCities";
import { getPartnerPosts } from "../../components/home/searchCatalog";
import styles from "./Home.module.css";

export default function Home() {
  const [partnerPosts, setPartnerPosts] = useState([]);
  const [partnersUnavailable, setPartnersUnavailable] = useState(false);

  useEffect(() => {
    const request = new AbortController();
    getPartnerPosts(request.signal).then((posts) => {
      if (!request.signal.aborted) setPartnerPosts(posts);
    }).catch(() => {
      if (!request.signal.aborted) setPartnersUnavailable(true);
    });
    return () => request.abort();
  }, []);

  return (
    <>
      <HeroHome partnerPosts={partnerPosts} />
      <TopJobs />
      <ProductsServices />
      <NetworkPeople />
      <PartnerPreview posts={partnerPosts} unavailable={partnersUnavailable} />
      <Collaboration />
      <BusinessMatchRoute />
      <Categories />
      <WorldCities />
      <UkrainianCompanies />
      <Company />
      <section className={`${styles.wrap} container`} aria-labelledby="home-publish-title">
        <div className={styles.callout}>
          <h2 id="home-publish-title">Розкажіть, що шукаєте чи пропонуєте</h2>
          <p>Знайдіть команду для спільного проєкту або покажіть, чим можете допомогти іншим.</p>
          <div className={styles.actions}>
            <Link to="/partners?panel=publish#partner-board-title">Опублікувати запит</Link>
            <Link to="/market?panel=add#products-services-title">Додати товар або послугу</Link>
          </div>
        </div>
      </section>
    </>
  );
}
