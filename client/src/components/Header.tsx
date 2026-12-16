import { useEffect, useState } from "react";
import LanguageToggle from "@/components/LanguageToggle";
import ThemeSwitch from "@/components/ThemeSwitch";
import { hapticTap } from "@/lib/haptics";
import { useLang } from "@/lib/i18n";
import { scrollBehavior } from "@/lib/motion";
import { requestBooking } from "@/lib/serviceMenu";

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const { t } = useLang();

  const navItems = [
    { id: "services", label: t("სერვისები", "Services") },
    { id: "gallery", label: t("გალერეა", "Gallery") },
    { id: "prices", label: t("ფასები", "Prices") },
    { id: "contact", label: t("კონტაქტი", "Contact") },
  ];

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 24);
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (event: React.MouseEvent, id: string) => {
    event.preventDefault();
    hapticTap();
    document.getElementById(id)?.scrollIntoView({ behavior: scrollBehavior() });
  };

  return (
    <header className="site-header" data-scrolled={isScrolled}>
      <div className="site-header-row">
        <div className="site-header-lead">
          {/* Phones: what the studio is, as its logo says it. Desktop: the way around the page. */}
          <span className="label label-latin site-header-kind">Nail &amp; Laser</span>
          <nav className="site-nav label" aria-label={t("მთავარი ნავიგაცია", "Main navigation")}>
            {navItems.map((item) => (
              <a key={item.id} href={`#${item.id}`} onClick={(e) => scrollToSection(e, item.id)}>
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        {/* biome-ignore lint/a11y/useValidAnchor: a real in-page link (works without JS); the handler only smooths the scroll */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            hapticTap();
            window.scrollTo({ top: 0, behavior: scrollBehavior() });
          }}
          className="label label-latin site-header-name"
          aria-label="THE MR Studio"
          data-testid="button-logo"
        >
          THE MR
        </a>

        <div className="site-tools">
          <LanguageToggle />
          <ThemeSwitch />
          <button
            type="button"
            onClick={() => {
              hapticTap();
              requestBooking();
            }}
            className="label header-book"
            data-testid="header-book"
          >
            {t("დაჯავშნა", "Book")}
          </button>
        </div>
      </div>
    </header>
  );
}
