import type { SpecialOffer } from "@shared/schema";
import { useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";
import { useState } from "react";
import { useLang } from "@/lib/i18n";
import { scrollBehavior } from "@/lib/motion";
import { offerPercent } from "@/lib/offerPercent";
import { stripDecorativeSymbols } from "@/lib/sanitizeText";

export default function SpecialOfferBanner() {
  const { t } = useLang();
  const [dismissed, setDismissed] = useState(false);

  const { data: activeOffer } = useQuery<SpecialOffer | null>({
    queryKey: ["/api/special-offers/active"],
  });

  if (!activeOffer || dismissed) {
    return null;
  }

  const message = stripDecorativeSymbols(activeOffer.message);
  const percent = offerPercent(message);

  const handleClick = () => {
    if (activeOffer.link) {
      if (activeOffer.link.startsWith("#")) {
        const element = document.querySelector(activeOffer.link);
        element?.scrollIntoView({ behavior: scrollBehavior() });
      } else {
        window.location.href = activeOffer.link;
      }
    }
  };

  // One line between two hairlines under the hero — never a floating pill.
  return (
    <div className="offer-line" data-testid="special-offer-banner">
      <div className="edge offer-line-row">
        {activeOffer.link ? (
          <button type="button" onClick={handleClick} className="offer-line-text offer-line-link">
            {message}
          </button>
        ) : (
          <p className="offer-line-text">{message}</p>
        )}
        {/* The owner's message already says the number; this is the same number, set large */}
        {percent === null ? null : (
          <span className="offer-line-number" aria-hidden>
            {percent}
            <i>%</i>
          </span>
        )}
        <button
          type="button"
          className="offer-line-close"
          onClick={() => setDismissed(true)}
          aria-label={t("დახურვა", "Dismiss")}
          data-testid="button-dismiss-banner"
        >
          <X className="w-3.5 h-3.5" strokeWidth={1.6} />
        </button>
      </div>
    </div>
  );
}
