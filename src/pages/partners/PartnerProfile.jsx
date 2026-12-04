import { Link } from "react-router-dom";
import { listingTypes, workFormats } from "../../../shared/partners.js";
import { locationText } from "../../../shared/locations.js";
import MessageDraft from "../../components/shared/MessageDraft";
import layout from "../people/PersonResume.module.css";
import PartnerGallery from "./PartnerGallery";
import styles from "./PartnerBoard.module.css";

export default function PartnerProfile({ post, search, loading, error, notice, saved, onSave, onWrite, onRetry, onUpload }) {
  const company = post?.type === "company";
  const title = company ? post.author : post?.title;
  const place = post && locationText(post);
  const subject = post && { name: title, id: post.id };
  const [first, second] = post?.author.split(/\s+/) ?? [];
  const initials = second ? first[0] + second[0] : first?.slice(0, 2);

  return (
    <div className={`${layout.page} ${styles.profile} container`}>
      <Link className={layout.back} to={{ pathname: "/partners", search }}>До каталогу партнерів</Link>
      {post ? (
        <>
          <header className={layout.intro}>
            <span className={`${layout.portrait} ${styles.profileMark}`} aria-hidden="true">
              {initials}
            </span>
            <div className={styles.profileIdentity}>
              <p className={layout.caption}>{listingTypes[post.type]}{post.example && " · Демонстраційний профіль"}</p>
              <h1>{title}</h1>
              <p className={layout.role}>{company ? post.title : post.author}</p>
              <ul className={layout.facts} role="list">
                {place && <li>{place}</li>}
                <li>{workFormats[post.format]}</li>
                {post.own && <li>Ваше оголошення</li>}
              </ul>
            </div>
          </header>
          <p className={styles.notice} role="status">{notice}</p>
          <div className={layout.layout}>
            <div className={layout.content}>
              <PartnerGallery post={post} name={title} panelClass={layout.panel} onUpload={onUpload} />
              <section className={layout.panel} aria-labelledby="partner-profile-about">
                <h2 id="partner-profile-about">{company ? "Про компанію" : "Про співпрацю"}</h2>
                <p className={styles.profileDescription}>{post.description}</p>
              </section>
              <section className={layout.panel} aria-labelledby="partner-profile-skills">
                <h2 id="partner-profile-skills">{company ? "Напрями роботи" : "Напрями й навички"}</h2>
                <ul className={layout.skills} role="list">
                  {post.skills.map((skill) => <li key={skill}>{skill}</li>)}
                </ul>
              </section>
            </div>
            <aside className={layout.sidebar} aria-label="Дії та контакти">
              <section className={`${layout.panel} ${layout.actions}`} aria-labelledby="partner-profile-actions">
                <h2 id="partner-profile-actions">Зв’язок із партнером</h2>
                {post.example && (
                  <>
                    <MessageDraft subject={subject} draftId={`partner-${post.id}`} kind="collaboration"
                      description="Для цього прикладу можна зберегти чернетку в браузері."
                      buttonClassName={`${layout.button} ${layout.primary}`} />
                    <MessageDraft subject={subject} draftId={`partner-${post.id}`} label="Написати автору"
                      description="Для цього прикладу можна зберегти чернетку в браузері."
                      buttonClassName={layout.button} />
                  </>
                )}
                {!post.example && !post.own && (
                  <>
                    <button className={`${layout.button} ${layout.primary}`} type="button" aria-haspopup="dialog" onClick={() => onWrite(post, true)}>
                      Запропонувати співпрацю
                    </button>
                    <button className={layout.button} type="button" aria-haspopup="dialog" onClick={() => onWrite(post)}>
                      Написати автору
                    </button>
                  </>
                )}
                <button className={layout.button} type="button" aria-pressed={saved} onClick={() => onSave(post.id)}>
                  {saved ? "Збережено" : "Зберегти оголошення"}
                </button>
              </section>
              <section className={layout.panel} aria-labelledby="partner-profile-contact">
                <h2 id="partner-profile-contact">Контакти</h2>
                <p>{post.example ? "Це демонстраційний профіль. Контакти не вказані."
                  : post.own ? "Відповіді на ваше оголошення з’являться у «Вхідних» каталогу партнерів."
                  : "Напишіть автору через повідомлення BusinessNavigator."}</p>
              </section>
            </aside>
          </div>
        </>
      ) : (
        <div className={layout.panel}>
          <h1>{error ? "Не вдалося відкрити оголошення" : loading ? "Завантажуємо оголошення…" : "Оголошення не знайдено"}</h1>
          {error && <><p role="alert">{error}</p><button type="button" className={layout.button} onClick={onRetry}>Спробувати ще раз</button></>}
        </div>
      )}
    </div>
  );
}
