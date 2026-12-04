import { useRef, useState } from "react";
import { getLocation } from "../../../shared/locations.js";
import LocationFields from "../../components/shared/LocationFields";
import useRouteDialog from "../../components/shared/useRouteDialog";
import styles from "./CareerCatalog.module.css";

const draftKey = "bn-career-resume-draft";
const tips = [
  { title: "Підлаштуйте резюме під вакансію", text: "Винесіть нагору досвід і навички, які відповідають вимогам конкретної посади." },
  { title: "Покажіть результат своєї роботи", text: "Наведіть приклад задачі, поясніть свій внесок і вкажіть результат, якщо його можна виміряти." },
  { title: "Підготуйте короткий супровідний текст", text: "Назвіть посаду, поясніть, чому вона вас цікавить, і додайте один доречний приклад роботи." },
];

function readDraft() {
  try {
    return JSON.parse(localStorage.getItem(draftKey)) ?? {};
  } catch {
    return {};
  }
}

export default function CareerSidebar() {
  const dialogRef = useRef(null);
  useRouteDialog("resume", dialogRef);
  const [draft] = useState(readDraft);
  const [notice, setNotice] = useState("");

  function submit(event) {
    event.preventDefault();
    const values = Object.fromEntries(
      [...new FormData(event.currentTarget)].map(([key, value]) => [key, value.trim()]),
    );
    if (![values.name, values.role, values.summary].every(Boolean)) {
      setNotice("Заповніть усі поля.");
      return;
    }
    try {
      localStorage.setItem(draftKey, JSON.stringify(values));
      setNotice("Чернетку збережено в цьому браузері.");
    } catch {
      setNotice("Не вдалося зберегти чернетку в браузері.");
    }
  }

  return (
    <aside className={styles.sidebar}>
      <div className={styles.resume}>
        <button className={styles.resumeButton} type="button" aria-haspopup="dialog" onClick={() => dialogRef.current.showModal()}>
          Розмістити резюме
        </button>
        <p>Додайте бажану посаду, досвід і навички до чернетки резюме.</p>
      </div>

      <section className={styles.aside} aria-labelledby="career-tips">
        <h2 id="career-tips">Поради з пошуку роботи</h2>
        {tips.map(({ title, text }) => (
          <details className={styles.tip} key={title}>
            <summary>{title}</summary>
            <p>{text}</p>
          </details>
        ))}
        <p className={styles.demo}>У каталозі є демонстраційні оголошення та вакансії, додані в цьому браузері.</p>
      </section>

      <dialog className={styles.resumeDialog} ref={dialogRef} aria-labelledby="career-resume-title">
        <form className={styles.closeForm} method="dialog">
          <button className={styles.close} type="submit" aria-label="Закрити форму резюме">×</button>
        </form>
        <h2 id="career-resume-title">Чернетка резюме</h2>
        <p>Чернетка зберігається в цьому браузері.</p>
        <form className={styles.resumeForm} onSubmit={submit} onChange={() => setNotice("")}>
          <label>Ім’я та прізвище <input name="name" defaultValue={draft.name} maxLength={80} required /></label>
          <label>Бажана посада <input name="role" defaultValue={draft.role} maxLength={100} required /></label>
          <label>Досвід і навички <textarea name="summary" defaultValue={draft.summary} rows={4} maxLength={800} required /></label>
          <LocationFields initialLocation={getLocation(draft)} />
          <button className={`${styles.action} ${styles.primary}`} type="submit">Зберегти чернетку</button>
          {notice && <p role="status">{notice}</p>}
        </form>
      </dialog>
    </aside>
  );
}
