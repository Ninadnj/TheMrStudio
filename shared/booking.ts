// Booking rules used by both the booking sheet and the server, so they always agree.

/** Start times a client can choose. */
export const bookingTimes = [
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
  "17:30",
  "18:00",
  "18:30",
] as const;

/** Every request is planned as one visit of this length; the owner can change it in the admin. */
export const VISIT_MINUTES = 90;

/** A visit can be requested until this long before it starts. */
export const NOTICE_MINUTES = 60;

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const NAME_MIN_LENGTH = 2;
export const PHONE_MIN_DIGITS = 9;
export const hasPhoneDigits = (phone: string) => phone.replace(/\D/g, "").length >= PHONE_MIN_DIGITS;

/** Minutes from midnight. */
export function minutesOf(time: string) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + (m || 0);
}

/** The half hours ("HH:MM") a period touches, in minutes from midnight. */
export function halfHours(start: number, end: number): string[] {
  const touched: string[] = [];
  for (let m = Math.floor(start / 30) * 30; m < end; m += 30) {
    touched.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
  }
  return touched;
}

/** Start times where a whole visit does not fit between the busy half hours. */
export function timesWithoutRoom(busy: ReadonlySet<string>): string[] {
  return bookingTimes.filter((time) => {
    const start = minutesOf(time);
    return halfHours(start, start + VISIT_MINUTES).some((half) => busy.has(half));
  });
}

/** The moment a studio-local date and time stands for. Tbilisi is UTC+4 all year. */
export const studioTime = (date: string, time: string) => Date.parse(`${date}T${time}:00+04:00`);
