import { useId, useState } from "react";
import { emptyLocation, getLocationOptions, locationKeys, locationLabels, updateLocation } from "../../../shared/locations.js";

export default function LocationFields({ cityRequired = false, initialLocation = emptyLocation }) {
  const [value, setValue] = useState(initialLocation);
  const id = useId();
  return locationKeys.map((key) => {
    const listId = `${id}-${key}`;
    return (
      <label key={key}>{locationLabels[key]}
        <input name={key} list={listId} maxLength={64} value={value[key]} required={key === "city" && cityRequired}
          disabled={key === "district" && !value.city.trim()}
          onChange={(event) => setValue(updateLocation(value, key, event.target.value))} />
        <datalist id={listId}>
          {getLocationOptions(key, { ...value, [key]: "" }, [], true).map((option) => <option key={option} value={option} />)}
        </datalist>
      </label>
    );
  });
}
