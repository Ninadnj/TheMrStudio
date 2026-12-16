import { ArrowRight } from "lucide-react";
import { hapticTap } from "@/lib/haptics";
import { useLang } from "@/lib/i18n";
import { scrollBehavior } from "@/lib/motion";
import { type BookingCategory, bookingCategories, type MenuGroup, serviceStats, usePriceMenu } from "@/lib/serviceMenu";

type Category = {
  id: string;
  titleKa: string;
  titleEn: string;
  subtitleKa: string;
  subtitleEn: string;
  /** Bookable services in this category — its treatments are counted and its menu group is the scroll target. */
  bookings: BookingCategory[];
  /** The small line drawing that moves in the block's corner (full class name, so Tailwind keeps its rules). */
  motif: "motif-nails" | "motif-beam" | "motif-ripple";
  /** Ink blocks at the ends, the sand block in the middle. */
  tone: "ink" | "sand";
};

const categories: Category[] = [
  {
    id: "nails",
    titleKa: "ფრჩხილები",
    titleEn: "Nails",
    subtitleKa: "მანიკური · პედიკური",
    subtitleEn: "Manicure · Pedicure",
    bookings: ["Manicure", "Pedicure"],
    motif: "motif-nails",
    tone: "ink",
  },
  {
    id: "laser",
    titleKa: "ლაზერი",
    titleEn: "Laser",
    subtitleKa: "ეპილაცია",
    subtitleEn: "Hair removal",
    bookings: ["Epilation"],
    motif: "motif-beam",
    tone: "sand",
  },
  {
    id: "cosmetology",
    titleKa: "ესთეტიკა",
    titleEn: "Aesthetics",
    subtitleKa: "კოსმეტოლოგია",
    subtitleEn: "Cosmetology",
    bookings: ["Cosmetology"],
    motif: "motif-ripple",
    tone: "ink",
  },
];

const MOTIF_LINES: Record<Category["motif"], number> = { "motif-nails": 4, "motif-beam": 3, "motif-ripple": 3 };

const inCategory = (cat: Category) => (item: { booking: string }) =>
  cat.bookings.includes(item.booking as BookingCategory);

function showInMenu(menu: MenuGroup[], cat: Category) {
  const group = menu.find((g) => g.items.some(inCategory(cat)));
  const target = group ? document.getElementById(`category-${group.id}`) : document.getElementById("prices");
  target?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
}

export default function Services() {
  const { t, lang } = useLang();
  const { menu } = usePriceMenu();

  const names = bookingCategories.map((c) => (lang === "ka" ? c.labelKa : c.labelEn));

  return (
    <>
      {/* The four services as one running line; decoration only (the list above and the blocks below say it) */}
      <div className="marquee" aria-hidden>
        <div className="marquee-track">
          {[0, 1].flatMap((round) =>
            names.map((name, i) => (
              <span key={`${round}-${name}`} data-outline={i % 2 === 1 || undefined}>
                {name}
              </span>
            )),
          )}
        </div>
      </div>

      <section id="services" className="services" aria-labelledby="services-title">
        <h2 id="services-title" className="sr-only">
          {t("სერვისები", "Services")}
        </h2>

        {/* Three blocks: name, starting price as a numeral, what it covers. A block opens its prices. */}
        <ol className="service-blocks">
          {categories.map((cat, i) => {
            const { count, from } = serviceStats(menu, cat.bookings);
            return (
              <li
                key={cat.id}
                className={cat.tone === "sand" ? "service-block service-block-sand" : "service-block ink-block"}
              >
                <button
                  type="button"
                  className="service-block-button"
                  onClick={() => {
                    hapticTap();
                    showInMenu(menu, cat);
                  }}
                  data-testid={`service-card-${cat.id}`}
                >
                  <span className="service-block-head">
                    <span className="service-block-title">{t(cat.titleKa, cat.titleEn)}</span>
                    <span className="label label-latin" aria-hidden>
                      0{i + 1} / 0{categories.length}
                    </span>
                  </span>
                  <span className="service-block-figure">
                    {from !== null && (
                      <>
                        <span className="sr-only">{t(`${from} ₾-დან`, `from ${from} ₾`)}</span>
                        <span className="service-block-number" aria-hidden>
                          {from}
                        </span>
                        <span className="label service-block-from" aria-hidden>
                          {t("₾-დან", "₾ · from")}
                        </span>
                      </>
                    )}
                  </span>
                  <span className="service-block-foot">
                    <span className="label">
                      {t(cat.subtitleKa, cat.subtitleEn)} · {count} {t("პროცედურა", "treatments")}
                    </span>
                    <span className={`motif ${cat.motif}`} aria-hidden>
                      {Array.from({ length: MOTIF_LINES[cat.motif] }, (_, n) => (
                        // biome-ignore lint/suspicious/noArrayIndexKey: identical decorative strokes that never reorder
                        <i key={n} />
                      ))}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="services-foot edge">
          {/* biome-ignore lint/a11y/useValidAnchor: a real in-page link (works without JS); the handler only smooths the scroll */}
          <a
            href="#prices"
            className="link-line"
            onClick={(e) => {
              e.preventDefault();
              hapticTap();
              document.getElementById("prices")?.scrollIntoView({ behavior: scrollBehavior() });
            }}
            data-testid="services-all-prices"
          >
            {t("ყველა ფასი", "All prices")}
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
          </a>
        </div>
      </section>
    </>
  );
}
