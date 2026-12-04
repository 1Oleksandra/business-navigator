const citiesByCountry = {
  Україна: { Київ: ["Подільський", "Шевченківський"], Одеса: ["Приморський"], Львів: ["Галицький"] },
  Польща: { Варшава: ["Воля", "Мокотув"] },
  Німеччина: { Берлін: ["Мітте", "Кройцберг"] },
  Канада: { Торонто: ["Даунтаун", "Норт-Йорк"], Ванкувер: ["Даунтаун", "Кітсілано"] },
  Туреччина: { Стамбул: ["Кадикьой", "Бешикташ"] },
  США: { "Нью-Йорк": ["Мангеттен", "Бруклін"] },
};

export const locationLabels = { country: "Країна", city: "Місто", district: "Район" };
export const locationKeys = ["country", "city", "district"];
export const emptyLocation = { country: "", city: "", district: "" };
const compare = (value = "") => value.trim().toLocaleLowerCase("uk").replace(/[’ʼ]/g, "'");

export function getLocation(entry) {
  const country = entry.country || Object.keys(citiesByCountry).find((name) =>
    Object.keys(citiesByCountry[name]).some((city) => compare(city) === compare(entry.city)));
  return { country: country || "", city: entry.city || "", district: entry.district || "" };
}

export function locationText(entry) {
  return Object.values(getLocation(entry)).filter(Boolean).join(" · ");
}

export function matchesLocation(entry, filters) {
  const location = getLocation(entry);
  return locationKeys.every((key) => !filters[key] || compare(location[key]) === compare(filters[key]));
}

export function getLocationOptions(key, current, entries = [], includeDirectory = false) {
  const parents = locationKeys.slice(0, locationKeys.indexOf(key));
  const parentsMatch = (entry) => parents.every((parent) =>
    !current[parent] || compare(current[parent]) === compare(entry[parent]));
  const places = entries.map(getLocation);
  if (includeDirectory) {
    for (const [country, cities] of Object.entries(citiesByCountry)) {
      for (const [city, districts] of Object.entries(cities)) {
        for (const district of districts) places.push({ country, city, district });
      }
    }
  }
  const options = new Map();
  for (const entry of places.filter(parentsMatch)) {
    if (entry[key]) options.set(compare(entry[key]), entry[key]);
  }
  if (current[key]) options.set(compare(current[key]), current[key]);
  return [...options.values()].sort((first, second) => first.localeCompare(second, "uk"));
}

export function updateLocation(current, key, value) {
  const next = { ...current, [key]: value };
  for (const child of locationKeys.slice(locationKeys.indexOf(key) + 1)) next[child] = "";
  return next;
}

export function readLocationParams(params) {
  return Object.fromEntries(locationKeys.map((key) => [key, params.get(key) ?? ""]));
}

export function setLocationParams(params, location) {
  const next = new URLSearchParams(params);
  next.delete("panel");
  for (const key of locationKeys) {
    if (location[key]) next.set(key, location[key]);
    else next.delete(key);
  }
  return next;
}
