import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useParams } from "react-router-dom";
import Home from "./pages/home/Home";
import SectionPage from "./pages/SectionPage";
import PartnerBoard from "./pages/partners/PartnerBoard";
import { sections } from "./pages/sections";
import Header from "./components/header/Header";
import Footer from "./components/footer/Footer";
import CareerCatalog from "./pages/career/CareerCatalog";
import { getCareerListings } from "./data/jobs";
import Collaboration from "./components/home/Collaboration";
import BusinessMatchRoute from "./components/home/BusinessMatchRoute";
import PeopleCatalog from "./pages/people/PeopleCatalog";
import PersonResume from "./pages/people/PersonResume";
import { people } from "./data/homeCatalog";
import MarketCatalog from "./pages/market/MarketCatalog";

const sectionPaths = { career: "/career/:jobId?", market: "/market/:offerId?", partners: "/partners/:postId?" };

function PartnersPage() {
  const { postId } = useParams();
  return <><PartnerBoard />{!postId && <><Collaboration /><BusinessMatchRoute /></>}</>;
}

const sectionContent = {
  career: <CareerCatalog />,
  partners: <PartnersPage />,
  people: <PeopleCatalog />,
  market: <MarketCatalog />,
};

function Site() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const section = sections.find((item) => item.path === pathname || (sectionPaths[item.id] && pathname.startsWith(`${item.path}/`)));
    const listing = getCareerListings().find((item) => pathname === `/career/${item.id}`);
    const person = people.find((item) => pathname === `/people/${item.id}`);
    const title = person?.name ?? listing?.title ?? section?.title;
    document.title = title ? `${title} | BusinessNavigator` : "BusinessNavigator";

    if (hash) {
      const target = document.getElementById(hash.slice(1));
      target?.scrollIntoView();
      if (hash === "#site-search") target?.querySelector("input")?.focus({ preventScroll: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/people/:personId" element={<PersonResume />} />
          {sections.map((section) => (
            <Route key={section.id} path={sectionPaths[section.id] ?? section.path} element={
              <SectionPage section={section}>{sectionContent[section.id]}</SectionPage>
            } />
          ))}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  return <BrowserRouter basename={import.meta.env.BASE_URL}><Site /></BrowserRouter>;
}
