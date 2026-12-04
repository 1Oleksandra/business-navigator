import { Link } from "react-router-dom";
import { getLocation } from "../../../shared/locations.js";
import { people } from "../../data/homeCatalog";
import { getCareerListings } from "../../data/jobs";
import { sections } from "../../pages/sections";
import styles from "./Footer.module.css";

const groups = [
  { id: "career", links: [
    ["Вакансії", "/career?type=vacancy"],
    ["Проєкти й підряд", "/career?type=project"],
    ["Розмістити резюме", "/career?panel=resume"],
    ["Поради з пошуку роботи", "/career#career-tips"],
  ] },
  { id: "market", links: [
    ["Каталог товарів і послуг", "/market"],
    ["Товари", "/market?type=product"],
    ["Послуги", "/market?type=service"],
    ["Додати товар або послугу", "/market?panel=add#products-services-title"],
  ] },
  { id: "people", links: [
    ["Резюме фахівців", "/people"],
    ["Збережені фахівці", "/people?saved=1"],
    ["Business Match", "/partners#match-route-title"],
  ] },
  { id: "partners", links: [
    ["Компанії", "/partners?type=company"],
    ["Пропозиції співпраці", "/partners?type=offering"],
    ["Опублікувати запит", "/partners?panel=publish#partner-board-title"],
  ] },
  { title: "Платформа", links: [
    ["Про платформу", "/#about-platform"],
    ["Міста", "/#world-cities-title"],
    ["Українські компанії", "/#ukrainian-companies-title"],
  ] },
  { title: "Кабінет", links: [
    ["Вхідні повідомлення", "/partners?panel=inbox#partner-board-title"],
    ["Збережені вакансії", "/career?saved=1"],
    ["Збережені товари й послуги", "/market?saved=1"],
  ] },
];

const roles = [...new Set(people.map(({ role }) => role))];

function FooterLinks({ links }) {
  return (
    <ul className={styles.links} role="list">
      {links.map(([label, to]) => <li key={label}><Link to={to}>{label}</Link></li>)}
    </ul>
  );
}

export default function Footer() {
  const countries = [...new Set(getCareerListings().map((listing) => getLocation(listing).country).filter(Boolean))]
    .sort((first, second) => first.localeCompare(second, "uk"));
  const quickLinks = [
    { title: "Робота за країною", links: countries.map((country) => [country, `/career?${new URLSearchParams({ country })}`]) },
    { title: "Фахівці за професією", links: roles.map((role) => [role, `/people?${new URLSearchParams({ q: role })}`]) },
  ];
  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.brandRow}>
          <Link className={styles.brand} to="/">BusinessNavigator</Link>
          <p>Знайдіть роботу, працівника, товар чи партнера.</p>
        </div>
        <nav className={styles.navigation} aria-label="Навігація у футері">
          {groups.map(({ id, title, links }) => {
            const section = sections.find((item) => item.id === id);
            return (
              <div className={styles.group} key={id ?? title}>
                <h2 className={styles.heading} style={section ? { "--footer-accent": section.color } : undefined}>
                  {section ? <Link to={section.path}>{section.title}</Link> : title}
                </h2>
                <FooterLinks links={links} />
              </div>
            );
          })}
        </nav>
        <nav className={styles.shortcuts} aria-label="Швидкий пошук у каталогах">
          {quickLinks.map(({ title, links }) => (
            <div className={styles.group} key={title}>
              <h2 className={styles.heading}>{title}</h2>
              <FooterLinks links={links} />
            </div>
          ))}
        </nav>
        <p className={styles.copyright}>© {new Date().getFullYear()} BusinessNavigator</p>
      </div>
    </footer>
  );
}
