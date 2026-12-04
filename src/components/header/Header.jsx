import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import styles from "./Header.module.css";

const mainLinks = [
  { label: "Знайти роботу", to: "/career" },
  { label: "Товари й послуги", to: "/market" },
  { label: "Знайти працівника", to: "/people" },
  { label: "Знайти партнера", to: "/partners" },
];

const moreLinks = [
  { label: "Business Match", to: "/partners#match-route-title" },
  { label: "Міста", to: "/#world-cities-title" },
  { label: "Компанії", to: "/#ukrainian-companies-title" },
  { label: "Стартапи" },
  { label: "Статті" },
  { label: "Знання" },
  { label: "Історії компаній" },
  { label: "Аналітика" },
];

const publishLinks = [
  { label: "Оголошення про співпрацю", to: "/partners?panel=publish#partner-board-title" },
  { label: "Товар або послуга", to: "/market?panel=add#products-services-title" },
];

const accountLinks = [
  { label: "Вхідні повідомлення", to: "/partners?panel=inbox#partner-board-title" },
  { label: "Увійти" },
  { label: "Реєстрація" },
];

function MenuLinks({ items, close }) {
  return items.map(({ label, to }) => to ? (
    <Link key={label} to={to} onClick={close}>{label}</Link>
  ) : (
    <span key={label} className={styles.unavailable}>{label}<small>Незабаром</small></span>
  ));
}

function HeaderMenu({ id, label, active, toggle, className, buttonClass, children }) {
  const open = active === id;

  return (
    <div className={`${styles.menu} ${className ?? ""}`} data-header-menu={id}>
      <button
        type="button"
        className={`${styles.trigger} ${buttonClass ?? ""}`}
        aria-expanded={open}
        aria-controls={`header-${id}`}
        onClick={() => toggle(id)}
      >
        {label}
      </button>
      {open && <div id={`header-${id}`} className={styles.panel}>{children}</div>}
    </div>
  );
}

export default function Header() {
  const [activeMenu, setActiveMenu] = useState(null);
  const headerRef = useRef(null);

  useEffect(() => {
    if (!activeMenu) return;
    const menu = headerRef.current.querySelector(`[data-header-menu="${activeMenu}"]`);

    function closeOutside(event) {
      if (!menu.contains(event.target)) setActiveMenu(null);
    }

    function closeOnEscape(event) {
      if (event.key === "Escape") {
        setActiveMenu(null);
        menu.firstElementChild.focus();
      }
    }

    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [activeMenu]);

  const close = () => setActiveMenu(null);
  const toggle = (id) => setActiveMenu((current) => current === id ? null : id);
  const menuProps = { active: activeMenu, toggle };

  return (
    <header id="site-top" className={styles.header} ref={headerRef}>
      <div className={`${styles.inner} container`}>
        <Link className={styles.logo} to="/" aria-label="BusinessNavigator — головна" onClick={close}>
          <span className={styles.mark} aria-hidden="true">BN</span>
          <span className={styles.brand}>BusinessNavigator</span>
        </Link>

        <nav className={styles.navigation} aria-label="Головна навігація">
          {mainLinks.map(({ to, label }) => <NavLink key={to} to={to} onClick={close}>{label}</NavLink>)}
          <HeaderMenu id="more" label="Ще" className={styles.more} {...menuProps}>
            <MenuLinks items={moreLinks} close={close} />
            <Link className={styles.about} to="/#about-platform" onClick={close}>Про платформу</Link>
          </HeaderMenu>
        </nav>

        <div className={styles.actions}>
          <Link className={styles.searchShortcut} to="/#site-search" aria-label="Пошук" onClick={close}>
            <span className={styles.magnifier} aria-hidden="true" />
          </Link>
          <HeaderMenu id="publish" label="Розмістити" buttonClass={styles.publish} {...menuProps}>
            <MenuLinks items={publishLinks} close={close} />
          </HeaderMenu>
          <HeaderMenu id="account" label="Кабінет" className={styles.account} {...menuProps}>
            <MenuLinks items={accountLinks} close={close} />
          </HeaderMenu>
          <HeaderMenu id="mobile" label="Меню" className={styles.mobile} {...menuProps}>
            <MenuLinks items={mainLinks} close={close} />
            <hr />
            <MenuLinks items={moreLinks} close={close} />
            <Link to="/#about-platform" onClick={close}>Про платформу</Link>
            <hr />
            <MenuLinks items={accountLinks} close={close} />
          </HeaderMenu>
        </div>
      </div>
    </header>
  );
}
