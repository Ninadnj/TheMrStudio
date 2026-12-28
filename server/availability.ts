// Which start times are free, and saving a request only while its time still is.
import { bookingTimes, halfHours, minutesOf, NOTICE_MINUTES, studioTime, timesWithoutRoom } from "@shared/booking";
import type { Booking, InsertBooking, Staff } from "@shared/schema";
import { getCalendarBusySlots } from "./google-calendar";
import { storage } from "./storage";

/** Staff entries that share a Google Calendar are one person (e.g. manicure and pedicure). */
async function samePerson(staffId: string): Promise<Staff[]> {
  const all = await storage.getAllStaff();
  const selected = all.find((s) => s.id === staffId);
  if (!selected) return [];
  return selected.calendarId ? all.filter((s) => s.calendarId === selected.calendarId) : [selected];
}

/** Requests on this site that hold their time, pending or confirmed. Without staffId: anyone's. */
async function activeBookings(date: string, staffId?: string): Promise<Booking[]> {
  const ids = staffId ? new Set([staffId, ...(await samePerson(staffId)).map((s) => s.id)]) : null;
  const bookings = await storage.getBookingsByDate(date);
  return bookings
    .filter((b) => b.status === "pending" || b.status === "confirmed")
    .filter((b) => !ids || ids.has(b.staffId ?? ""));
}

const bookedHalfHours = (bookings: Booking[]) =>
  bookings.flatMap((b) => halfHours(minutesOf(b.time), minutesOf(b.time) + Number.parseInt(b.duration, 10)));

/** Half hours taken in Google Calendar. If it cannot be read, the site's own bookings still count. */
async function calendarBusy(date: string, staffId?: string): Promise<Set<string>> {
  const staff = staffId ? await samePerson(staffId) : await storage.getAllStaff();
  const calendarIds = [...new Set(staff.flatMap((s) => s.calendarId || []))];
  if (calendarIds.length === 0) {
    console.warn(`[Availability] No Google Calendar set for staff ${staffId ?? "(all)"}`);
  }
  return getCalendarBusySlots(calendarIds, date);
}

/** Start times a client cannot choose: taken, too short for a visit, passed or starting too soon. */
export async function unavailableTimes(date: string, staffId?: string): Promise<string[]> {
  const busy = new Set([
    ...(await calendarBusy(date, staffId)),
    ...bookedHalfHours(await activeBookings(date, staffId)),
  ]);
  const taken = new Set(timesWithoutRoom(busy));
  const earliest = Date.now() + NOTICE_MINUTES * 60_000;
  return bookingTimes.filter((time) => taken.has(time) || studioTime(date, time) <= earliest);
}

/** The same person asking for the same visit again, e.g. after the connection dropped. */
const isRetry = (saved: Booking, visit: InsertBooking) =>
  (["staffId", "time", "service", "email", "phone"] as const).every((field) => saved[field] === visit[field]);

/** A database call that never answers may hold up the next client this long, not for good. */
const TURN_LIMIT_MS = 10_000;
let lastTurn: Promise<unknown> = Promise.resolve();

/**
 * Saves the request, or returns undefined when its time has passed or is no longer free.
 * A retry gets the booking that is already saved, with isNew false.
 * Checking and saving run one request at a time, so two clients cannot both get the same time.
 * That holds for one server process, which is how the site runs; more would need a database lock.
 */
export async function reserveVisit(
  visit: InsertBooking & { staffId: string },
): Promise<{ booking: Booking; isNew: boolean } | undefined> {
  if (studioTime(visit.date, visit.time) <= Date.now()) return undefined;
  // Outside the queue: a slow answer from Google must not hold up other clients.
  const calendar = await calendarBusy(visit.date, visit.staffId);
  const turn = lastTurn.then(async () => {
    const bookings = await activeBookings(visit.date, visit.staffId);
    const saved = bookings.find((b) => isRetry(b, visit));
    if (saved) return { booking: saved, isNew: false };
    const busy = new Set([...calendar, ...bookedHalfHours(bookings)]);
    if (timesWithoutRoom(busy).includes(visit.time)) return undefined;
    return { booking: await storage.createBooking(visit), isNew: true };
  });
  lastTurn = Promise.race([
    turn.catch(() => undefined),
    new Promise((resolve) => setTimeout(resolve, TURN_LIMIT_MS).unref()),
  ]);
  return turn;
}
