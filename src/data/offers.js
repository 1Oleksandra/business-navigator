import kraftPackaging from "../img/market/kraft-packaging-sample.png";

export const storageKey = "business-navigator-offers";
export const offerTypes = { product: "Товар", service: "Послуга" };

export const examples = [
  {
    id: "example-1", type: "product", name: "Пакування для інтернет-магазинів",
    description: "Картонні коробки та паперові пакети для відправлень.",
    country: "Україна", city: "Київ", district: "Подільський",
    price: "Від 18 ₴ за одиницю", tags: ["Пакування", "Доставка"],
    details: "Коробки трьох розмірів для одягу, аксесуарів та невеликих товарів. Паперові пакети можна замовити окремо. Вартість партії залежить від розміру, кількості та способу доставки.",
    photos: [
      { src: kraftPackaging, side: "left", alt: "Закрита крафтова коробка та паперові пакети" },
      { src: kraftPackaging, side: "right", alt: "Відкрита крафтова коробка з пакувальним папером" },
    ],
  },
  { id: "example-2", type: "service", name: "Дизайн сайту", description: "Прототип і дизайн сторінок для малого бізнесу.", country: "Польща", city: "Варшава", district: "Воля", price: "За домовленістю", tags: ["Вебдизайн", "Дистанційно"], details: "У послугу входять структура сторінок, прототип, дизайн для комп’ютера й телефона та передача макетів у Figma. Обсяг і строки погоджуються перед стартом." },
  { id: "example-3", type: "service", name: "Бухгалтерський супровід ФОП", description: "Допомога з обліком, податками та звітністю.", country: "Україна", city: "Одеса", district: "Приморський", price: "Від 1 500 ₴ на місяць", tags: ["Бухгалтерія", "Дистанційно"], details: "Щомісячний облік доходів, календар сплати податків і підготовка звітності. Перед стартом узгоджується перелік потрібних документів і формат обміну ними." },
];

export function readOffers() {
  try {
    const offers = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    return Array.isArray(offers) ? offers.filter((offer) =>
      typeof offer?.id === "string" && Object.hasOwn(offerTypes, offer.type)
      && typeof offer.name === "string" && typeof offer.description === "string",
    ) : [];
  } catch {
    return [];
  }
}
