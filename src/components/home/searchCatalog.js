import { people, companies } from "../../data/homeCatalog";
import { getCareerListings } from "../../data/jobs";
import { examples, offerTypes, readOffers } from "../../data/offers";
import { locationText, matchesLocation } from "../../../shared/locations.js";

export const categories = ["Усі категорії", "Партнер", "Працівник", "Кар’єра", "Товар", "Послуга", "Компанія"];
const categoryDestinations = {
  "Кар’єра": "/career#top-jobs-title",
  "Працівник": "/people#network-people-title",
  "Компанія": "/#ukrainian-companies-title",
};

const normalize = (text) => text.toLocaleLowerCase("uk").replace(/[’ʼ]/g, "'");

export const searchLocations = () => [...people, ...companies, ...getCareerListings(), ...examples, ...readOffers()];

export async function getPartnerPosts(signal) {
  const response = await fetch("/api/partners", { signal });
  if (!response.ok) throw new Error("Партнерства недоступні");
  const { posts } = await response.json();
  return posts;
}

function findMatches(entries, { query, category, ...location }) {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  return entries.filter((entry) => {
    const content = normalize([entry.title, entry.detail, entry.category, locationText(entry), ...entry.keywords].filter(Boolean).join(" "));
    return (category === categories[0] || entry.category === category)
      && matchesLocation(entry, location)
      && words.every((word) => content.includes(word));
  }).map((entry) => ({ ...entry, place: locationText(entry), to: entry.to ?? categoryDestinations[entry.category] }));
}

export async function searchCatalog(filters, signal) {
  const entries = [
    ...getCareerListings().map(({ id, title, company, tags, description, country, city, district }) => ({
      title, detail: company, country, city, district, category: "Кар’єра", keywords: [description, ...tags], to: `/career/${id}`,
    })),
    ...people.map(({ id, name, role, city, district, skills, pitch }) => ({
      title: name, detail: role, category: "Працівник", city, district, keywords: [pitch, ...skills], to: `/people/${id}`,
    })),
    ...companies.map(({ name, city, category, description }) => ({
      title: name, detail: category, city, category: "Компанія", country: "Україна", keywords: [description],
    })),
    ...[...readOffers(), ...examples].map(({ id, name, type, country, city, district, description, tags = [] }) => ({
      title: name, category: offerTypes[type], country, city, district, keywords: [description, ...tags], to: `/market/${id}`,
    })),
  ];

  let partnersUnavailable = false;
  let partnerLocations = [];
  if ([categories[0], "Партнер", "Компанія"].includes(filters.category)) {
    try {
      const posts = await getPartnerPosts(signal);
      partnerLocations = posts.map(({ country, city, district }) => ({ country, city, district }));
      entries.push(...posts.map(({ id, type, title, author, country, city, district, description, skills }) => ({
        title: type === "company" ? author : title, detail: type === "company" ? title : author,
        category: type === "company" ? "Компанія" : "Партнер", country, city, district,
        keywords: [description, ...skills], to: `/partners/${id}`,
      })));
    } catch {
      if (signal.aborted) return null;
      partnersUnavailable = true;
    }
  }

  return { entries: findMatches(entries, filters), partnersUnavailable, partnerLocations };
}
