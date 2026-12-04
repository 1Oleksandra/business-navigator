import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { listingTypes, workFormats } from "../../../shared/partners.js";
import { maxPartnerPhotos, partnerPhotoTypes } from "../../../shared/partnerPhotos.js";
import { locationText, matchesLocation, readLocationParams, setLocationParams } from "../../../shared/locations.js";
import LocationFields from "../../components/shared/LocationFields";
import LocationFilters from "../../components/shared/LocationFilters";
import MessageDraft from "../../components/shared/MessageDraft";
import useRouteDialog from "../../components/shared/useRouteDialog";
import PartnerProfile from "./PartnerProfile";
import encodePartnerPhotos from "./encodePartnerPhotos";
import styles from "./PartnerBoard.module.css";

const savedKey = "bn-saved-partner-posts";
const dateFormat = new Intl.DateTimeFormat("uk-UA", { dateStyle: "medium", timeStyle: "short" });
const normalize = (value) => value.toLocaleLowerCase("uk").replace(/[’ʼ]/g, "'");

function readSaved() {
  try {
    const ids = JSON.parse(localStorage.getItem(savedKey) ?? "[]");
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
}

async function requestBoard(path = "", data) {
  const response = await fetch(`/api/partners${path}`, data && {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.headers.get("content-type")?.includes("application/json")) {
    throw new Error("Сервіс співпраці недоступний. Спробуйте пізніше.");
  }
  const result = await response.json();
  if (!response.ok) throw new Error(result.error ?? "Не вдалося завершити дію.");
  return result;
}

function Options({ values }) {
  return Object.entries(values).map(([value, label]) => <option key={value} value={value}>{label}</option>);
}

function Filter({ label, value, onChange, children }) {
  return (
    <label>
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">Усі</option>
        {children}
      </select>
    </label>
  );
}

function Dialog({ dialogRef, id, title, children }) {
  return (
    <dialog className={styles.dialog} ref={dialogRef} aria-labelledby={id}>
      <form className={styles.closeForm} method="dialog">
        <button className={styles.close} type="submit" aria-label="Закрити">×</button>
      </form>
      <h3 id={id}>{title}</h3>
      {children}
    </dialog>
  );
}

function ListingCard({ post, onWrite, to, saved, onSave }) {
  const company = post.type === "company";
  const title = company ? post.author : post.title;
  const context = company ? post.title : post.author;
  const [first, second] = post.author.split(/\s+/);
  const initials = second ? first[0] + second[0] : first.slice(0, 2);
  return (
    <article className={styles.card}>
      <Link className={styles.cardLink} to={to} aria-label={`Відкрити оголошення — ${title}`} />
      <div className={styles.cardHeader}>
        <span className={styles.initials} data-type={post.type} aria-hidden="true">{initials}</span>
        <div>
          <div className={styles.cardTop}>
            <span className={styles.type} data-type={post.type}>{listingTypes[post.type]}</span>
            {post.example && <span className={styles.meta}>Приклад</span>}
            {post.own && <span className={styles.meta}>Ваше оголошення</span>}
          </div>
          <h3>{title}</h3>
          <p className={styles.context}>{context}</p>
        </div>
        <button type="button" className={styles.secondary} aria-pressed={saved} onClick={() => onSave(post.id)}>
          {saved ? "Збережено" : "Зберегти"}
        </button>
      </div>
      <p className={styles.description}>{post.description}</p>
      <ul className={styles.skills} aria-label="Напрями й навички" role="list">
        {post.skills.map((skill) => <li key={skill}>{skill}</li>)}
      </ul>
      <div className={styles.cardBottom}>
        <ul className={styles.facts} role="list">
          {locationText(post) && <li>{locationText(post)}</li>}
          <li>{workFormats[post.format]}</li>
        </ul>
        {post.example && (
          <MessageDraft subject={{ name: title, id: post.id }} draftId={`partner-${post.id}`} label="Написати автору"
            description="Для цього прикладу можна зберегти чернетку в браузері." buttonClassName={styles.action} />
        )}
        {!post.example && !post.own && (
          <button type="button" className={styles.action} onClick={() => onWrite(post)}>
            Написати автору
          </button>
        )}
      </div>
    </article>
  );
}

export default function PartnerBoard() {
  const [board, setBoard] = useState(null);
  const { postId } = useParams();
  const [params, setParams] = useSearchParams();
  const [saved, setSaved] = useState(readSaved);
  const [publishType, setPublishType] = useState("seeking");
  const [loadError, setLoadError] = useState("");
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [sending, setSending] = useState(false);
  const [compose, setCompose] = useState(null);
  const [locationVersion, setLocationVersion] = useState(0);
  const refreshVersion = useRef(0);
  const publishRef = useRef(null);
  const messageRef = useRef(null);
  const inboxRef = useRef(null);
  useRouteDialog("publish", publishRef);
  useRouteDialog("inbox", inboxRef);

  const refresh = useCallback(async () => {
    const version = ++refreshVersion.current;
    try {
      const data = await requestBoard();
      if (version === refreshVersion.current) {
        setBoard(data);
        setLoadError("");
      }
    } catch (error) {
      if (version === refreshVersion.current) setLoadError(error.message);
    }
  }, []);

  useEffect(() => {
    const pendingRefresh = window.setTimeout(refresh, 0);
    return () => window.clearTimeout(pendingRefresh);
  }, [refresh]);

  const posts = board?.posts ?? [];
  const inbox = board?.inbox ?? [];
  const skills = [...new Set(posts.flatMap((post) => post.skills))].sort((a, b) => a.localeCompare(b, "uk"));
  const query = params.get("q") ?? "";
  const type = params.get("type") ?? "";
  const skill = params.get("skill") ?? "";
  const format = params.get("format") ?? "";
  const onlySaved = params.get("saved") === "1";
  const location = readLocationParams(params);
  const browseParams = new URLSearchParams(params);
  browseParams.delete("panel");
  const search = browseParams.toString();
  const words = normalize(query).split(/\s+/).filter(Boolean);
  const visible = posts.filter((post) => {
    const text = normalize([post.title, post.author, post.description, locationText(post), ...post.skills].join(" "));
    return (!type || post.type === type) && matchesLocation(post, location)
      && (!skill || post.skills.includes(skill)) && (!format || post.format === format)
      && (!onlySaved || saved.includes(post.id)) && words.every((word) => text.includes(word));
  });
  const selectedPost = posts.find((post) => String(post.id) === postId);

  function setFilter(key, value) {
    if (value) browseParams.set(key, value);
    else browseParams.delete(key);
    setParams(browseParams);
  }

  function toggleSaved(id) {
    const next = saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id];
    setSaved(next);
    try {
      localStorage.setItem(savedKey, JSON.stringify(next));
    } catch {
      // Saving still works in the current view.
    }
  }

  function open(dialogRef) {
    setFormError("");
    dialogRef.current.showModal();
  }

  function publish(type) {
    setPublishType(type);
    open(publishRef);
  }

  function writeTo(post, collaboration = false) {
    setCompose({
      id: `post-${post.id}-${collaboration ? "collaboration" : "message"}`,
      target: { postId: post.id },
      title: post.title,
      name: post.author,
      collaboration,
    });
    open(messageRef);
  }

  function replyTo(message) {
    inboxRef.current.close();
    setCompose({ id: `reply-${message.id}`, target: { replyTo: message.id }, title: message.title, name: message.senderName });
    open(messageRef);
  }

  async function uploadPhotos(postId, photos) {
    const result = await requestBoard(`/posts/${postId}/photos`, { photos });
    const updated = result.posts.find((post) => post.id === postId);
    refreshVersion.current += 1;
    setBoard((current) => ({
      ...current,
      posts: current.posts.map((post) => post.id === postId ? updated : post),
    }));
    setLoadError("");
  }

  async function submit(event, path, dialogRef) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const photos = fields.getAll("photos").filter((file) => file.name);
    fields.delete("photos");
    const data = Object.fromEntries(fields);
    const isPublishing = path === "/posts";
    setFormError("");
    setSending(true);
    try {
      if (photos.length) data.photos = await encodePartnerPhotos(photos);
      const result = await requestBoard(path, isPublishing ? data : { ...data, ...compose.target });
      refreshVersion.current += 1;
      setBoard(result);
      setLoadError("");
      if (isPublishing) {
        setParams({}, { replace: true });
        setLocationVersion((version) => version + 1);
      }
      form.reset();
      setNotice(isPublishing ? "Оголошення опубліковано." : "Повідомлення надіслано.");
      dialogRef.current.close();
    } catch (error) {
      setFormError(error.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <section className={`${styles.board} ${postId ? styles.profileBoard : "container"}`} aria-label={postId ? "Оголошення про співпрацю" : "Каталог партнерів"} id="partner-board-title">
      {postId ? (
        <PartnerProfile key={postId} post={selectedPost} search={search} loading={!board && !loadError} error={loadError}
          notice={notice} saved={saved.includes(selectedPost?.id)} onSave={toggleSaved} onWrite={writeTo} onRetry={refresh} onUpload={uploadPhotos} />
      ) : (
        <>
          <form className={`${styles.filters} filter-stack`} role="search" aria-label="Пошук партнерів" onSubmit={(event) => {
            event.preventDefault();
            setFilter("q", new FormData(event.currentTarget).get("q").trim());
          }}>
            <label className={styles.keyword}>Компанія, напрям або навичка
              <input name="q" key={query} type="search" defaultValue={query} placeholder="Наприклад, ITLEO, освіта або Figma" maxLength={120} />
            </label>
            <LocationFilters entries={posts} value={location} onChange={(next) => setParams(setLocationParams(params, next))} />
            <Filter label="Навичка або напрям" value={skill} onChange={(value) => setFilter("skill", value)}>
              {skills.map((item) => <option key={item}>{item}</option>)}
            </Filter>
            <Filter label="Формат роботи" value={format} onChange={(value) => setFilter("format", value)}>
              <Options values={workFormats} />
            </Filter>
            <button className={`${styles.action} ${styles.searchButton}`} type="submit">Знайти</button>
          </form>
          <div className={`${styles.typeFilters} filter-stack`} role="group" aria-label="Тип оголошення">
            {[["", "Усі"], ["company", "Компанії"], ["seeking", listingTypes.seeking], ["offering", listingTypes.offering]].map(([value, label]) => (
              <button key={label} className={styles.secondary} type="button" aria-pressed={type === value} onClick={() => setFilter("type", value)}>{label}</button>
            ))}
            <button className={styles.secondary} type="button" aria-pressed={onlySaved} onClick={() => setFilter("saved", onlySaved ? "" : "1")}>Збережені</button>
          </div>
          <div className={styles.layout}>
            <div className={styles.results}>
              <div className={styles.heading}>
                <h2>Оголошення про співпрацю</h2>
                {board && <p className={styles.meta} role="status">Знайдено: {visible.length}</p>}
              </div>
              <p className={styles.notice} role="status">{notice}</p>
              {loadError && (
                <div className={styles.empty}>
                  <p role="alert">{loadError}</p>
                  <button type="button" className={styles.secondary} onClick={refresh}>Спробувати ще раз</button>
                </div>
              )}
              {!loadError && !board && <p className={styles.empty} role="status">Завантажуємо оголошення…</p>}
              {board && visible.length === 0 && (
                <div className={styles.empty}>
                  <p>За вибраними умовами оголошень немає.</p>
                  <button type="button" className={styles.secondary} onClick={() => setParams({})}>Скинути фільтри</button>
                </div>
              )}
              <div className={styles.grid}>
                {visible.map((post) => (
                  <ListingCard key={post.id} post={post} to={{ pathname: `/partners/${post.id}`, search }}
                    onWrite={writeTo} saved={saved.includes(post.id)} onSave={toggleSaved} />
                ))}
              </div>
            </div>
            <aside className={styles.sidebar} aria-label="Публікації й повідомлення">
              <section className={styles.card}>
                <h2>Шукаєте партнера?</h2>
                <p className={styles.description}>Опишіть, кого шукаєте або що можете запропонувати для спільного проєкту.</p>
                <button type="button" className={styles.action} onClick={() => publish("seeking")}>Додати оголошення</button>
              </section>
              <section className={styles.card}>
                <h2>Представте свою компанію</h2>
                <p className={styles.description}>Додайте напрями роботи й умови співпраці, щоб партнери могли вас знайти.</p>
                <button type="button" className={styles.secondary} onClick={() => publish("company")}>Додати компанію</button>
              </section>
              <button type="button" className={styles.secondary} onClick={() => {
                open(inboxRef);
                refresh();
              }}>Вхідні{inbox.length > 0 && ` (${inbox.length})`}</button>
            </aside>
          </div>
        </>
      )}

      <Dialog dialogRef={publishRef} id="partner-publish-title" title="Додати оголошення">
        <p className={styles.meta}>Повідомлення надійдуть у «Вхідні» цього браузера.</p>
        <form className={styles.fields} onSubmit={(event) => submit(event, "/posts", publishRef)}>
          <label>Тип оголошення<select name="type" value={publishType} onChange={(event) => setPublishType(event.target.value)}><Options values={listingTypes} /></select></label>
          <label>{publishType === "company" ? "Назва компанії" : "Ваше ім’я або назва команди"}<input name="author" maxLength={64} required /></label>
          <label>{publishType === "company" ? "Напрям роботи" : "Назва оголошення"}<input name="title" maxLength={100} required /></label>
          <div className={styles.fieldPair}><LocationFields key={locationVersion} cityRequired /></div>
          <label>Формат роботи<select name="format"><Options values={workFormats} /></select></label>
          <label>Навички й напрями через кому<input name="skills" maxLength={180} placeholder="Наприклад, Figma, UI/UX" required /></label>
          <label>Короткий опис<textarea name="description" rows={4} maxLength={700} required /></label>
          <label>Фотографії
            <input name="photos" type="file" multiple accept={partnerPhotoTypes.join(",")} />
            <small>До {maxPartnerPhotos} фото. JPG, PNG або WebP, до 4 МБ кожне.</small>
          </label>
          {formError && <p className={styles.error} role="alert">{formError}</p>}
          <button className={styles.action} type="submit" disabled={sending}>{sending ? "Публікуємо…" : "Опублікувати"}</button>
        </form>
      </Dialog>

      <Dialog dialogRef={messageRef} id="partner-message-title" title={compose?.collaboration ? "Запропонувати співпрацю" : "Написати повідомлення"}>
        {compose && <p className={styles.meta}>{compose.name} · {compose.title}</p>}
        <form key={compose?.id} className={styles.fields} onSubmit={(event) => submit(event, "/messages", messageRef)}>
          <label>Ваше ім’я<input name="senderName" maxLength={64} required /></label>
          <label>
            {compose?.collaboration ? "Ідея, формат співпраці та наступний крок" : "Повідомлення"}
            <textarea name="body" rows={5} maxLength={1200} required />
          </label>
          {formError && <p className={styles.error} role="alert">{formError}</p>}
          <button className={styles.action} type="submit" disabled={sending}>{sending ? "Надсилаємо…" : "Надіслати"}</button>
        </form>
      </Dialog>

      <Dialog dialogRef={inboxRef} id="partner-inbox-title" title="Вхідні повідомлення">
        <div className={styles.inboxHeader}>
          <p className={styles.meta}>Вхідні доступні в браузері, з якого ви опублікували оголошення або написали автору.</p>
          <button type="button" className={styles.secondary} onClick={refresh}>Оновити</button>
        </div>
        {loadError && <p className={styles.error} role="alert">{loadError}</p>}
        {!loadError && inbox.length === 0 && <p className={styles.empty}>Поки що повідомлень немає.</p>}
        <ul className={styles.inbox} role="list">
          {inbox.map((message) => (
            <li key={message.id}>
              <strong>{message.senderName}</strong>
              <p className={styles.meta}>{message.title} · {dateFormat.format(new Date(message.createdAt))}</p>
              <p className={styles.description}>{message.body}</p>
              <button type="button" className={styles.secondary} onClick={() => replyTo(message)}>Відповісти</button>
            </li>
          ))}
        </ul>
      </Dialog>
    </section>
  );
}
