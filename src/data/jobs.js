export const jobs = [
  {
    id: "senior-qa-automation",
    postedAt: "2026-12-01",
    type: "vacancy",
    title: "Senior QA Automation Engineer",
    company: "Українська аутсорсинг-компанія",
    employer: { initials: "УА", description: "Команда розробляє вебзастосунки для клієнтів і супроводжує їх від перевірки якості до релізу." },
    country: "Україна",
    format: "remote",
    description: "Підтримуйте автоматизовані тести для вебзастосунку й API. Допомагайте команді знаходити регресії до релізу та покращувати стабільність тестів.",
    responsibilities: ["Підтримувати API та E2E-тести.", "Розбирати збої в CI й документувати регресії."],
    requirements: ["Досвід автоматизації тестів.", "Уміння працювати з HTTP-запитами та CI."],
    tags: ["QA", "API", "Автоматизація"],
  },
  {
    id: "project-manager",
    postedAt: "2026-11-30",
    type: "vacancy",
    title: "Project Manager",
    company: "Nova Venture",
    employer: { initials: "NV", description: "Продуктова команда працює над цифровими сервісами. Менеджер проєкту координує роботу команди й планує релізи." },
    city: "Київ",
    district: "Шевченківський",
    format: "hybrid",
    description: "Координуйте команду цифрового продукту, плануйте релізи й тримайте учасників проєкту в курсі пріоритетів, дедлайнів і ризиків.",
    responsibilities: ["Узгоджувати план релізів і пріоритети.", "Стежити за обсягом робіт і залежностями."],
    requirements: ["Досвід ведення цифрових проєктів.", "Уміння організувати комунікацію між командами."],
    tags: ["PM", "Agile", "Планування"],
  },
  {
    id: "frontend-engineer-react",
    postedAt: "2026-12-03",
    type: "vacancy",
    title: "Frontend Engineer React",
    company: "Astra",
    employer: { initials: "AS", description: "Команда розробляє вебінтерфейси на React і спільну бібліотеку компонентів. Розробники працюють разом із дизайнерами та командою API." },
    format: "remote",
    description: "Розробляйте інтерфейси на React і вдосконалюйте спільні компоненти. Працюйте з дизайнером та API-командою над доступністю й швидкодією.",
    responsibilities: ["Створювати інтерфейси та багаторазові компоненти.", "Підключати API й перевіряти доступність інтерфейсів."],
    requirements: ["Практичний досвід React і TypeScript.", "Розуміння адаптивної верстки та роботи з API."],
    tags: ["React", "TypeScript", "CSS"],
  },
  {
    id: "business-development-manager",
    postedAt: "2026-11-29",
    type: "vacancy",
    title: "Business Development Manager",
    company: "UA Export Hub",
    employer: { initials: "UA", description: "Команда допомагає українським компаніям знаходити B2B-партнерів і виходити на нові ринки." },
    description: "Знаходьте нових B2B-партнерів для українських компаній, готуйте пропозиції та проводьте перші переговори з потенційними клієнтами.",
    responsibilities: ["Досліджувати ринки й формувати список потенційних партнерів.", "Проводити переговори та готувати комерційні пропозиції."],
    requirements: ["Досвід у B2B-продажах або партнерствах.", "Англійська для листування й переговорів."],
    tags: ["Sales", "B2B", "English"],
  },
];

const careerListings = [
  ...jobs,
  {
    id: "saas-ux-audit",
    postedAt: "2026-12-02",
    type: "project",
    title: "UX-аудит кабінету користувача",
    company: "Команда SaaS-проєкту",
    employer: { initials: "SA", description: "Команда розвиває онлайн-сервіс і хоче спростити перші кроки користувачів у кабінеті." },
    format: "remote",
    description: "Потрібен фахівець для аудиту онбордингу. Результат роботи — перелік проблем за пріоритетом і прототип покращеного сценарію входу.",
    responsibilities: ["Проаналізувати шлях нового користувача.", "Підготувати рекомендації й прототип у Figma."],
    requirements: ["Досвід UX-аудитів і прототипування.", "Уміння обґрунтовувати зміни на прикладах."],
    tags: ["UX", "Figma", "SaaS"],
  },
  {
    id: "test-automation-workshop",
    postedAt: "2026-12-04",
    type: "project",
    title: "Воркшоп з автоматизації тестування",
    company: "Освітня команда",
    employer: { initials: "ОК", description: "Команда готує практичні воркшопи для технічних фахівців. Цей проєкт присвячено автоматизації тестування." },
    city: "Варшава",
    district: "Мокотув",
    format: "hybrid",
    description: "Допоможіть підготувати практичний воркшоп для команди. Разом учасники напишуть перші автотести й налаштують їх запуск у CI.",
    responsibilities: ["Підготувати приклад застосунку й вправи для учасників.", "Провести воркшоп і залишити коротку інструкцію."],
    requirements: ["Досвід роботи з автотестами та CI.", "Готовність пояснювати технічні теми початківцям."],
    tags: ["QA", "Навчання", "CI"],
  },
];

const vacancyKey = "bn-local-vacancies";

function readVacancies() {
  try {
    const items = JSON.parse(localStorage.getItem(vacancyKey) ?? "[]");
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

export function getCareerListings() {
  return [...readVacancies(), ...careerListings];
}

export function saveVacancy(fields) {
  const id = `local-${crypto.randomUUID?.() ?? Date.now()}`;
  const vacancy = {
    ...fields, id, type: "vacancy", postedAt: new Date().toISOString(), local: true,
    tags: [], responsibilities: [], requirements: [],
  };
  localStorage.setItem(vacancyKey, JSON.stringify([vacancy, ...readVacancies()]));
  return id;
}
