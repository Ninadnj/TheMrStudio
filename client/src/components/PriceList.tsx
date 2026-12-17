import { ArrowRight, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { hapticTap } from "@/lib/haptics";
import { useLang } from "@/lib/i18n";
import { stagger } from "@/lib/reveal";
import { type BookingCategory, type MenuGroup, requestBooking, usePriceMenu } from "@/lib/serviceMenu";

function priceFromOf(group: MenuGroup): number {
  return group.items.reduce((min, it) => (typeof it.price === "number" && it.price < min ? it.price : min), Infinity);
}

/** Prices as a menu in columns: name, dotted leader, the price as a numeral. A row opens booking for it. */
export default function PriceList() {
  const { t, lang } = useLang();
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const { menu } = usePriceMenu();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menu
      .filter((group) => activeFilter === "all" || group.id === activeFilter)
      .map((group) =>
        q
          ? {
              ...group,
              items: group.items.filter(
                (it) => it.nameEn.toLowerCase().includes(q) || it.nameKa.toLowerCase().includes(q),
              ),
            }
          : group,
      )
      .filter((group) => group.items.length > 0);
  }, [menu, activeFilter, search]);

  const filters = [
    { id: "all", label: t("ყველა", "All") },
    ...menu
      .filter((group) => group.items.length > 0)
      .map((group) => ({ id: group.id, label: lang === "ka" ? group.shortKa : group.shortEn })),
  ];

  const total = menu.reduce((sum, group) => sum + group.items.length, 0);

  return (
    <section id="prices" className="prices edge scroll-mt-16" aria-labelledby="prices-title">
      <div className="section-bar">
        <h2 id="prices-title" className="section-big" data-reveal="mask">
          <span>{t("ფასები", "Prices")}</span>
        </h2>
        {total > 0 && (
          <span className="label">
            {total} {t("პროცედურა", "treatments")}
          </span>
        )}
      </div>

      <div className="prices-tools">
        <div className="prices-search">
          <Search className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("პროცედურის ძებნა", "Search a treatment")}
            aria-label={t("პროცედურის ძებნა", "Search a treatment")}
            className="prices-search-input"
            data-testid="prices-search"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="prices-search-clear"
              aria-label={t("გასუფთავება", "Clear search")}
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          )}
        </div>

        {/* biome-ignore lint/a11y/useSemanticElements: role="group" on a div is valid ARIA; a fieldset adds a required legend and default styling */}
        <div className="text-tabs" role="group" aria-label={t("კატეგორია", "Category")}>
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                hapticTap();
                setActiveFilter(f.id);
              }}
              className="text-tab"
              data-active={activeFilter === f.id}
              aria-pressed={activeFilter === f.id}
              data-testid={`price-filter-${f.id}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="prices-menu">
        {filtered.length === 0 && search && (
          <p className="prices-empty">{t(`„${search}“ ვერ მოიძებნა.`, `Nothing matches “${search}”.`)}</p>
        )}

        {filtered.map((group) => (
          <section
            key={group.id}
            id={`category-${group.id}`}
            className="menu-group scroll-mt-20"
            aria-labelledby={`menu-${group.id}`}
            data-testid={`price-category-${group.id}`}
          >
            <header className="menu-group-head" data-reveal="rise">
              <h3 id={`menu-${group.id}`} className="menu-group-title">
                {lang === "ka" ? group.titleKa : group.titleEn}
              </h3>
              <span className="menu-group-meta">
                {t(`${priceFromOf(group)} ₾-დან`, `from ${priceFromOf(group)} ₾`)}
              </span>
            </header>

            <ul className="menu-rows">
              {group.items.map((item, i) => {
                const name = lang === "ka" ? item.nameKa : item.nameEn;
                const duration = item.durationMin ? t(`${item.durationMin} წთ`, `${item.durationMin} min`) : null;
                const detail = [lang === "ka" ? item.nameEn : null, duration].filter(Boolean).join(" · ");
                return (
                  <li key={item.id} data-reveal="rise" style={stagger(i)}>
                    <button
                      type="button"
                      onClick={() => {
                        hapticTap();
                        requestBooking({ category: item.booking as BookingCategory, treatmentKey: item.id });
                      }}
                      className="menu-row"
                      title={t("დაჯავშნა", "Book")}
                      data-testid={`price-row-${group.id}-${i}`}
                    >
                      <span className="menu-row-name">
                        <span>{name}</span>
                        {detail && <small>{detail}</small>}
                      </span>
                      <span className="menu-row-leader" aria-hidden />
                      <span className="menu-row-price">
                        {item.price}
                        <span className="menu-row-currency"> ₾</span>
                      </span>
                      <ArrowRight className="menu-row-arrow h-4 w-4" strokeWidth={1.5} aria-hidden />
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      <p className="prices-note">
        {t("ფასები მითითებულია ლარში (₾) და შეიძლება შეიცვალოს.", "Prices are in Georgian lari (₾) and may change.")}
      </p>
    </section>
  );
}
