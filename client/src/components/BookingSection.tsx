import { ArrowRight } from "lucide-react";
import { hapticTap } from "@/lib/haptics";
import { useLang } from "@/lib/i18n";
import { scrollBehavior } from "@/lib/motion";
import { type BookingCategory, bookingCategories, requestBooking } from "@/lib/serviceMenu";
import { useStudio } from "@/lib/studio";

/**
 * Booking comes first: the four services as a numbered list directly under the hero.
 * A row opens the booking sheet with that service chosen (step 1 of 3 is done by the tap).
 * The sheet itself loads on demand (BookingLauncher).
 */
export default function BookingSection() {
  const { t, lang } = useLang();
  const studio = useStudio();

  const open = (category: BookingCategory) => {
    hapticTap();
    requestBooking({ category });
  };

  return (
    <section id="booking" className="book edge" aria-labelledby="booking-title">
      <div className="book-lead">
        <div className="book-head">
          <h2 id="booking-title" className="book-title" data-reveal="mask">
            <span>{t("დაჯავშნა", "Booking")}</span>
          </h2>
          <p className="book-count" aria-hidden>
            1<i>/3</i>
          </p>
        </div>
        <div className="book-steps" aria-hidden>
          <span data-on />
          <span />
          <span />
        </div>
        <p className="book-note">{t("დადასტურებას ელ. ფოსტით მიიღებთ", "We confirm your visit by email")}</p>
      </div>

      <div className="book-list">
        <p className="label book-list-label">{t("აირჩიეთ სერვისი", "Choose a service")}</p>
        <ol>
          {bookingCategories.map(({ value, labelKa, labelEn }, index) => (
            <li key={value}>
              <button
                type="button"
                onClick={() => open(value)}
                className="book-row"
                data-testid={`booking-shortcut-${value}`}
              >
                <span className="label label-latin book-row-num" aria-hidden>
                  0{index + 1}
                </span>
                <span className="book-row-name">{lang === "ka" ? labelKa : labelEn}</span>
                <svg
                  className="book-row-arrow"
                  width="44"
                  height="12"
                  viewBox="0 0 44 12"
                  fill="none"
                  aria-hidden="true"
                >
                  <path d="M0 6h43M38 1l5 5-5 5" stroke="currentColor" strokeWidth="1" />
                </svg>
              </button>
            </li>
          ))}
        </ol>

        <div className="book-links">
          {/* biome-ignore lint/a11y/useValidAnchor: a real in-page link (works without JS); the handler only smooths the scroll */}
          <a
            href="#prices"
            onClick={(e) => {
              e.preventDefault();
              hapticTap();
              document.getElementById("prices")?.scrollIntoView({ behavior: scrollBehavior() });
            }}
            className="link-line"
            data-testid="hero-view-prices"
          >
            {t("ფასების ნახვა", "View prices")}
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
          </a>
          <a
            href={studio.whatsappLink(t("გამარჯობა! მინდა დაჯავშნა.", "Hi, I'd like to book a visit."))}
            target="_blank"
            rel="noopener noreferrer"
            className="link-line"
          >
            {t("ან მოგვწერეთ WhatsApp-ზე", "or message us on WhatsApp")}
          </a>
        </div>
      </div>
    </section>
  );
}
