import type { HeroContent } from "@shared/schema";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { hapticTap } from "@/lib/haptics";
import { heroLayout } from "@/lib/heroLayout";
import { useLang } from "@/lib/i18n";
import { scrollBehavior } from "@/lib/motion";
import { requestBooking } from "@/lib/serviceMenu";
import { useStudio } from "@/lib/studio";

/** The studio's illustrated figure, cut out of its ground; preloaded in index.html. Admin uploads replace it. */
const FIGURE = { src: "/images/hero-figure.webp", width: 501, height: 994 };

export default function Hero() {
  const { t, lang } = useLang();
  const studio = useStudio();
  const { data: heroContent, isPending } = useQuery<Pick<HeroContent, "backgroundImage">>({
    queryKey: ["/api/hero-content"],
  });

  // Wait for the (tiny) answer before drawing, so an uploaded image never flashes in over the figure.
  // The figure's place keeps its size meanwhile; the figure itself is preloaded, so it paints at once.
  const customMedia = heroContent?.backgroundImage?.trim() || null;
  const layout = heroLayout(customMedia);
  const alt = t("THE MR Studio — სტუდიის ესთეტიკა", "THE MR Studio — studio mood");

  return (
    <section id="hero" className="hero" data-layout={layout} aria-labelledby="hero-title">
      <div className="hero-top">
        {/* The studio's name is the headline, the same in both languages: "M | R" on phones,
            "THE | MR Studio" from 640px, with the picture standing between the letters */}
        <h1 id="hero-title" className="hero-stage" aria-label="THE MR Studio">
          <span className="hero-word hero-word-the" aria-hidden>
            <span>THE</span>
          </span>
          <span className="hero-figure">
            <span className="hero-figure-sink block">
              {isPending ? null : layout === "video" && customMedia ? (
                <video src={customMedia} autoPlay loop muted playsInline aria-hidden className="hero-figure-el" />
              ) : (
                <img
                  src={customMedia ?? FIGURE.src}
                  alt={alt}
                  className="hero-figure-el"
                  width={customMedia ? undefined : FIGURE.width}
                  height={customMedia ? undefined : FIGURE.height}
                  // React 18 only passes the lowercase attribute through
                  {...{ fetchpriority: "high" }}
                  decoding="async"
                />
              )}
            </span>
          </span>
          <span className="hero-word hero-word-m" aria-hidden>
            <span>M</span>
          </span>
          <span className="hero-word hero-word-r" aria-hidden>
            <span>R</span>
          </span>
          <span className="hero-word hero-word-studio" aria-hidden>
            <span>Studio</span>
          </span>
        </h1>
        <span className="hero-rule" aria-hidden />
      </div>

      <div className="hero-foot edge hero-rise" style={{ animationDelay: "600ms" }}>
        <p className="label label-latin hero-foot-name" aria-hidden>
          Studio
        </p>
        <p className="label hero-address">{lang === "ka" ? studio.address.ka : studio.address.en}</p>
        <p className="label hero-kinds">{t("ფრჩხილები · ლაზერი · ესთეტიკა", "Nails · Laser · Aesthetics")}</p>
        <a className="label label-latin hero-phone" href={studio.phone.href}>
          {studio.phone.display}
        </a>
      </div>

      <div className="hero-actions edge hero-rise" style={{ animationDelay: "700ms" }}>
        <button
          type="button"
          onClick={() => {
            hapticTap();
            requestBooking();
          }}
          className="pill-primary"
          data-testid="hero-cta-book"
        >
          {t("დაჯავშნა", "Book appointment")}
        </button>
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
      </div>
    </section>
  );
}
