import { getLocationOptions, locationKeys, locationLabels, updateLocation } from "../../../shared/locations.js";

const allLabels = { country: "Усі країни", city: "Усі міста", district: "Усі райони" };

export default function LocationFilters({ entries, value, onChange, includeDirectory }) {
  return locationKeys.map((key) => {
    const options = getLocationOptions(key, value, entries, includeDirectory);
    const needsCity = key === "district" && !value.city;
    return (
      <label key={key}>{locationLabels[key]}
        <select name={key} value={value[key]} disabled={needsCity} onChange={(event) => onChange(updateLocation(value, key, event.target.value))}>
          <option value="">{needsCity ? "Спочатку місто" : allLabels[key]}</option>
          {options.map((option) => <option key={option}>{option}</option>)}
        </select>
      </label>
    );
  });
}
