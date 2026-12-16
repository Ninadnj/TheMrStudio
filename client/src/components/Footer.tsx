import { ArrowUpRight } from "lucide-react";
import { hapticTap } from "@/lib/haptics";
import { useLang } from "@/lib/i18n";
import { phoneParts } from "@/lib/phoneParts";
import { requestBooking } from "@/lib/serviceMenu";
import { useStudio } from "@/lib/studio";

/** Contact: an ink block that closes the page. The phone number is the headline. */
export default function Footer() {
  const { t, lang } = useLang();
  const studio = useStudio();
  const phone = phoneParts(studio.phone.display);

  const links = [
    {
      label: "WhatsApp",
      href: studio.whatsappLink(t("გამარჯობა! მაქვს კითხვა.", "Hi, I have a question.")),
      testid: "button-whatsapp",
    },
    { label: "Instagram", href: studio.instagram, testid: "button-instagram" },
    { label: "Facebook", href: studio.facebook, testid: "button-facebook" },
  ].flatMap((link) => (link.href ? [{ ...link, href: link.href }] : []));

  return (
    <footer id="contact" className="contact ink-block scroll-mt-12">
      <div className="contact-bar edge">
        <h2 id="contact-title" className="label">
          {t("კონტაქტი", "Contact")}
        </h2>
        <span className="contact-dot" aria-hidden />
      </div>

      <div className="contact-main edge">
        <div className="contact-lead">
          <a href={studio.phone.href} className="contact-phone" data-testid="footer-phone">
            {phone.dialCode && <i>{phone.dialCode}</i>}
            <span>{phone.number}</span>
          </a>

          <dl className="contact-facts">
            <div>
              <dt className="label">{t("მისამართი", "Address")}</dt>
              <dd>
                <a href={studio.mapUrl} target="_blank" rel="noopener noreferrer" data-testid="footer-address">
                  {lang === "ka" ? studio.address.ka : studio.address.en}
                </a>
              </dd>
            </div>
            {studio.hours && (
              <div>
                <dt className="label">{t("სამუშაო საათები", "Hours")}</dt>
                <dd>{lang === "ka" ? studio.hours.ka : studio.hours.en}</dd>
              </div>
            )}
            <div>
              <dt className="label">{t("ელ. ფოსტა", "Email")}</dt>
              <dd>
                <a href={`mailto:${studio.email}`} data-testid="footer-email">
                  {studio.email}
                </a>
              </dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={() => {
              hapticTap();
              requestBooking();
            }}
            className="pill-primary contact-book"
            data-testid="footer-booking-cta"
          >
            {t("დაჯავშნა", "Book appointment")}
          </button>
        </div>

        <ul className="contact-links">
          {links.map((link) => (
            <li key={link.label}>
              <a href={link.href} target="_blank" rel="noopener noreferrer" data-testid={link.testid}>
                {link.label}
                <ArrowUpRight className="h-4 w-4" strokeWidth={1} aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* The name as one running line; decoration only (the page title and header already say it) */}
      <div className="contact-marquee" aria-hidden>
        <div className="marquee-track">
          {[0, 1].map((round) => (
            <span key={round}>
              THE MR <i>Studio</i>
            </span>
          ))}
        </div>
      </div>

      {/* The maker's credit lives in the developer console (lib/signature.ts) */}
      <p className="label label-latin contact-base edge">© 2026 THE MR Studio</p>
    </footer>
  );
}
