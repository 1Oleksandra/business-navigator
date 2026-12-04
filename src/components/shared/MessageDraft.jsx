import { useId, useRef, useState } from "react";
import styles from "../../style/Home/NetworkPeople.module.css";

const actions = {
  message: { title: "Написати автору", field: "Повідомлення" },
  vacancy: { title: "Запропонувати вакансію", field: "Роль, умови роботи та посилання на вакансію" },
  collaboration: { title: "Запропонувати співпрацю", field: "Ідея, формат співпраці та наступний крок" },
  application: { title: "Відгукнутися", field: "Коротко про ваш досвід і посилання на резюме" },
  employerMessage: { title: "Написати компанії", field: "Повідомлення для роботодавця" },
};

export default function MessageDraft({
  subject,
  buttonClassName,
  kind = "message",
  label,
  draftId = subject.id,
  description = "Для демонстраційного профілю можна зберегти чернетку в цьому браузері.",
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const action = actions[kind];
  const buttonLabel = label ?? (kind === "message" ? "Написати" : action.title);
  const storageKey = `bn-${kind}-draft-${draftId}`;
  const [draft, setDraft] = useState(() => {
    try {
      return localStorage.getItem(storageKey) ?? "";
    } catch {
      return "";
    }
  });
  const [notice, setNotice] = useState("");

  function saveDraft(event) {
    event.preventDefault();
    try {
      localStorage.setItem(storageKey, draft);
      setNotice("Чернетку збережено в цьому браузері.");
    } catch {
      setNotice("Чернетка доступна, поки відкрита ця сторінка.");
    }
  }

  return (
    <>
      <button
        type="button"
        className={buttonClassName}
        aria-label={`${buttonLabel}: ${subject.name}`}
        aria-haspopup="dialog"
        onClick={() => dialogRef.current.showModal()}
      >
        {buttonLabel}
      </button>
      <dialog className={styles.dialog} ref={dialogRef} aria-labelledby={titleId}>
        <form className={styles.closeForm} method="dialog">
          <button type="submit" className={styles.close} aria-label="Закрити чернетку">×</button>
        </form>
        <h3 id={titleId}>{action.title}: {subject.name}</h3>
        <p className={styles.bio}>{description}</p>
        <form className={styles.messageForm} onSubmit={saveDraft}>
          <label>
            {action.field}
            <textarea
              value={draft}
              onChange={(event) => {
                setDraft(event.target.value);
                setNotice("");
              }}
              rows={4}
              maxLength={600}
              required
            />
          </label>
          <button className={styles.save} type="submit" disabled={!draft.trim()}>Зберегти чернетку</button>
          <p className={styles.notice} role="status">{notice}</p>
        </form>
      </dialog>
    </>
  );
}
