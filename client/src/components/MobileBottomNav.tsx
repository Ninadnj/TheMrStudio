import { useEffect, useState } from "react";
import { hapticTap } from "@/lib/haptics";
import { useLang } from "@/lib/i18n";
import { scrollBehavior } from "@/lib/motion";
import { requestBooking } from "@/lib/serviceMenu";

type SectionId = "home" | "services" | "gallery" | "booking" | "contact";

function scrollToId(id: SectionId) {
  if (id === "booking") {
    requestBooking();
    return;
  }
  if (id === "home") {
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
    return;
  }
  document.getElementById(id)?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
}

export default function MobileBottomNav() {
  const { t } = useLang();
  const [active, setActive] = useState<SectionId>("home");

  // Four places and one action: Book sits at the end as the ink cell
  const tabs: { id: SectionId; label: string }[] = [
    { id: "home", label: t("მთავარი", "Home") },
    { id: "services", label: t("სერვისები", "Services") },
    { id: "gallery", label: t("გალერეა", "Gallery") },
    { id: "contact", label: t("კონტაქტი", "Contact") },
    { id: "booking", label: t("დაჯავშნა", "Book") },
  ];

  useEffect(() => {
    // "Book" is an action, not a place: the booking list sits under the hero, so it counts as home
    const ids: SectionId[] = ["services", "gallery", "contact"];
    const handleScroll = () => {
      const y = window.scrollY + window.innerHeight * 0.4;
      let current: SectionId = "home";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= y) current = id;
      }
      if (window.scrollY < 200) current = "home";
      setActive(current);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav className="tabbar md:hidden" aria-label={t("ნავიგაცია", "Navigation")}>
      {tabs.map((tab) => {
        const isActive = active === tab.id;
        const isBook = tab.id === "booking";
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              hapticTap();
              scrollToId(tab.id);
            }}
            aria-current={isActive && !isBook ? "page" : undefined}
            className="tabbar-item"
            data-active={isActive}
            data-book={isBook}
            data-testid={`bottomnav-${tab.id}`}
          >
            {tab.label}
          </button>
        );
      })}
    </nav>
  );
}
