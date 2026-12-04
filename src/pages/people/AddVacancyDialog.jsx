import { useId, useState } from "react";
import { useNavigate } from "react-router-dom";
import { locationKeys } from "../../../shared/locations.js";
import { workFormats } from "../../../shared/partners.js";
import LocationFields from "../../components/shared/LocationFields";
import { saveVacancy } from "../../data/jobs";
import styles from "../../style/Home/ProductsServices.module.css";

export default function AddVacancyDialog({ dialogRef }) {
  const titleId = useId();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const title = data.get("title").trim();
    const company = data.get("company").trim();
    const description = data.get("description").trim();
    if (!title || !company || !description) {
      setError("Заповніть назву вакансії, компанію та опис.");
      return;
    }

    try {
      const id = saveVacancy({
        title, company, description, format: data.get("format"),
        ...Object.fromEntries(locationKeys.map((key) => [key, data.get(key)?.trim() ?? ""])),
      });
      dialogRef.current.close();
      navigate(`/career/${id}`);
    } catch {
      setError("Не вдалося зберегти вакансію в цьому браузері. Спробуйте ще раз.");
    }
  }

  return (
    <dialog ref={dialogRef} className={styles.dialog} aria-labelledby={titleId}>
      <form className={styles.closeForm} method="dialog">
        <button type="submit" className={styles.close} aria-label="Закрити форму">×</button>
      </form>
      <h3 id={titleId}>Додати вакансію</h3>
      <p className={styles.dialogIntro}>Вакансія зберігатиметься в цьому браузері.</p>
      <form className={styles.fields} onSubmit={submit} onChange={() => setError("")}>
        <label>Посада<input name="title" required maxLength={100} /></label>
        <label>Компанія<input name="company" required maxLength={80} /></label>
        <label>Опис вакансії<textarea name="description" rows={4} required maxLength={1200} /></label>
        <label>Формат роботи
          <select name="format">
            <option value="">Не вказано</option>
            {Object.entries(workFormats).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <LocationFields />
        {error && <p role="alert">{error}</p>}
        <button className={styles.action} type="submit">Зберегти вакансію</button>
      </form>
    </dialog>
  );
}
