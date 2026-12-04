import { useEffect, useState } from "react";
import styles from "./PersonResume.module.css";

async function request(path, options) {
  const response = await fetch(`/api/account/${path}`, options);
  if (!response.headers.get("content-type")?.includes("application/json")) throw new Error();
  return { status: response.status, data: await response.json() };
}

function updateSession(mode, values = {}) {
  return request(mode, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
  });
}

const unavailable = "Сервіс контактів тимчасово недоступний.";
const authErrors = {
  400: "Перевірте електронну пошту. Пароль має містити від 12 до 128 символів.",
  401: "Електронна пошта або пароль не збігаються.",
  409: "Акаунт із цією адресою вже існує. Увійдіть зі своїм паролем.",
  429: "Забагато спроб. Спробуйте пізніше.",
};

export default function ResumeContacts({ person }) {
  const [contact, setContact] = useState(null);
  const [access, setAccess] = useState("loading");
  const [mode, setMode] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const contactPath = `contacts/${person.id}`;

  useEffect(() => {
    const controller = new AbortController();
    request(contactPath, { signal: controller.signal }).then(({ status, data }) => {
      if (status === 200) setContact(data.email);
      setAccess(status === 200 ? "member" : status === 401 ? "guest" : "unavailable");
    }).catch(() => {
      if (!controller.signal.aborted) setAccess("unavailable");
    });
    return () => controller.abort();
  }, [contactPath]);

  async function submit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setNotice("");
    try {
      const result = await updateSession(mode, values);
      if (result.status !== 200) {
        setNotice(authErrors[result.status] ?? unavailable);
        return;
      }
      const { status, data } = await request(contactPath);
      if (status !== 200) throw new Error();
      setContact(data.email);
      setAccess("member");
      setMode(null);
    } catch {
      setNotice(unavailable);
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setBusy(true);
    setNotice("");
    try {
      const { status } = await updateSession("logout");
      if (status !== 200) throw new Error();
      setContact(null);
      setAccess("guest");
    } catch {
      setNotice(unavailable);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={styles.panel} aria-labelledby="resume-contacts">
      <h2 id="resume-contacts">Контакти</h2>
      {access === "loading" && <p role="status">Перевіряємо доступ…</p>}
      {access === "unavailable" && <p role="status">{unavailable}</p>}
      {access === "member" && (
        <>
          <p>Електронна пошта демонстраційного профілю</p>
          <p className={styles.email}>{contact}</p>
          <button className={styles.button} type="button" onClick={logout} disabled={busy}>Вийти</button>
        </>
      )}
      {access === "guest" && (
        <>
          <p>Увійдіть в акаунт або зареєструйтеся, щоб побачити контакти.</p>
          {mode ? (
            <form className={styles.form} onSubmit={submit}>
              <label>Електронна пошта
                <input type="email" name="email" autoComplete="email" maxLength={254} required />
              </label>
              <label>Пароль <span className={styles.hint}>(від 12 символів)</span>
                <input key={mode} type="password" name="password" autoComplete={mode === "register" ? "new-password" : "current-password"} minLength={12} maxLength={128} required />
              </label>
              <button className={`${styles.button} ${styles.primary}`} type="submit" disabled={busy}>
                {mode === "register" ? "Зареєструватися" : "Увійти"}
              </button>
              <button className={styles.button} type="button" onClick={() => { setMode(null); setNotice(""); }} disabled={busy}>Скасувати</button>
            </form>
          ) : (
            <div className={styles.authActions}>
              <button className={`${styles.button} ${styles.primary}`} type="button" onClick={() => setMode("login")}>Увійти</button>
              <button className={styles.button} type="button" onClick={() => setMode("register")}>Зареєструватися</button>
            </div>
          )}
        </>
      )}
      {notice && <p className={styles.error} role="alert">{notice}</p>}
    </section>
  );
}
