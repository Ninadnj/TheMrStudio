/**
 * The discount in an offer message ("ლაზერზე 30% ფასდაკლება" → 30), so the page can set it
 * large. Only a whole number from 1 to 100 directly followed by "%" counts; prices, dates
 * and phone numbers are left alone. The first percentage in the message wins.
 */
export function offerPercent(message: string | null | undefined): number | null {
  const match = /(?<![\d.,])(\d{1,3})\s?%/.exec(message ?? "");
  if (!match) return null;
  const value = Number(match[1]);
  return value >= 1 && value <= 100 ? value : null;
}
