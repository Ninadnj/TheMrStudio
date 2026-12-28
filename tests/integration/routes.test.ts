// The HTTP routes on the in-memory storage (no DATABASE_URL) with a stand-in for Google
// Calendar: no network, no database.
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import express from "express";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

/** What Google Calendar answers, per calendar ID. */
const google = vi.hoisted(() => ({ busy: {} as Record<string, { start: string; end: string }[]> }));
vi.mock("googleapis", () => ({
  google: {
    auth: { GoogleAuth: class {} },
    calendar: () => ({
      freebusy: {
        query: async ({ requestBody }: { requestBody: { items: { id: string }[] } }) => ({
          data: {
            calendars: Object.fromEntries(requestBody.items.map(({ id }) => [id, { busy: google.busy[id] ?? [] }])),
          },
        }),
      },
    }),
  },
}));

let server: Server;
let base: string;
let storage: typeof import("../../server/storage").storage;

beforeAll(async () => {
  // Empty, so nothing reaches a real database or mail server from a developer's shell.
  for (const name of ["DATABASE_URL", "EMAIL_USER", "EMAIL_PASS"]) vi.stubEnv(name, "");
  vi.stubEnv("GOOGLE_CALENDAR_SERVICE_ACCOUNT", Buffer.from("{}").toString("base64"));
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
  const { registerRoutes } = await import("../../server/routes");
  ({ storage } = await import("../../server/storage"));
  const app = express();
  app.use(express.json());
  server = await registerRoutes(app);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}, 60_000);

afterAll(async () => {
  await new Promise((resolve) => server.close(resolve));
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("removed endpoints", () => {
  it("has no public AI chat", async () => {
    const response = await fetch(`${base}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });
    expect(response.status).toBe(404);
  });
});

describe("booking", () => {
  // In-memory staff: 4 = laser (calendar "4"), 5 = cosmetology (calendar "5").
  const LASER = "4";
  const DAY = "2027-03-10";
  const request = {
    fullName: "ნინო ტესტაძე",
    email: "nino@example.com",
    phone: "555 12 34 56",
    service: "Laser: იღლიები",
    staffId: LASER,
    staffName: "სალომე",
    date: DAY,
    time: "12:00",
    notes: null,
  };
  const book = async (patch: Record<string, unknown> = {}) => {
    const response = await fetch(`${base}/api/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...request, ...patch }),
    });
    return { status: response.status, body: await response.json() };
  };
  const unavailable = async (staffId = LASER, date = DAY): Promise<string[]> => {
    const response = await fetch(`${base}/api/bookings/availability?date=${date}&staffId=${staffId}`);
    return (await response.json()).bookedTimes.sort();
  };

  beforeEach(async () => {
    google.busy = {};
    for (const booking of await storage.getAllBookings()) await storage.deleteBooking(booking.id);
    // 28 December 2026, 12:00 in Tbilisi.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-28T08:00:00Z"));
    return () => vi.useRealTimers();
  });

  it("saves a request as pending with a 90-minute visit, whatever else the client sends", async () => {
    const { status, body } = await book({ status: "confirmed", duration: "30", calendarEventId: "x" });
    expect(status).toBe(201);
    expect(body).toMatchObject({ fullName: "ნინო ტესტაძე", status: "pending", duration: "90", calendarEventId: null });
  });

  it("offers only start times where the whole visit fits", async () => {
    await book({ time: "12:00" });
    expect(await unavailable()).toEqual(["11:00", "11:30", "12:00", "12:30", "13:00"]);
  });

  it.each(["11:00", "11:30", "12:00", "12:30", "13:00"])("refuses %s when 12:00 is taken", async (time) => {
    await book({ time: "12:00" });
    expect((await book({ time, email: "other@example.com" })).status).toBe(409);
    expect(await storage.getAllBookings()).toHaveLength(1);
  });

  it("accepts visits right before and right after another one", async () => {
    await book({ time: "12:00" });
    expect((await book({ time: "10:30" })).status).toBe(201);
    expect((await book({ time: "13:30" })).status).toBe(201);
  });

  it("gives a time to only one of several clients who ask at the same moment", async () => {
    // Like a real database: the answer is a snapshot that arrives a moment later.
    const read = storage.getBookingsByDate.bind(storage);
    const slowRead = vi.spyOn(storage, "getBookingsByDate").mockImplementation(async (date) => {
      const snapshot = await read(date);
      await new Promise((resolve) => setTimeout(resolve, 10));
      return snapshot;
    });
    const client = (n: number, time = "12:00") => book({ time, email: `client${n}@example.com` });
    const answers = await Promise.all([client(1), client(2), client(3), client(4, "12:30")]);
    slowRead.mockRestore();
    expect(answers.map((a) => a.status).sort()).toEqual([201, 409, 409, 409]);
  });

  it("answers a client's own retry with the request already saved", async () => {
    const first = await book();
    const retry = await book();
    expect(retry.status).toBe(201);
    expect(retry.body.id).toBe(first.body.id);
    expect(await storage.getAllBookings()).toHaveLength(1);
  });

  it("does not take another service at the same time for a retry", async () => {
    await book();
    expect((await book({ service: "Laser: ფეხები" })).status).toBe(409);
  });

  it("does not let one stuck database call hold up the next clients for good", async () => {
    const { reserveVisit } = await import("../../server/availability");
    vi.useFakeTimers({ toFake: ["Date", "setTimeout"] });
    const visit = { ...request, status: "pending", duration: "90" };
    const stuck = vi.spyOn(storage, "getBookingsByDate").mockImplementationOnce(() => new Promise(() => {}));
    void reserveVisit(visit);
    const next = reserveVisit({ ...visit, time: "15:00" });
    await vi.advanceTimersByTimeAsync(15_000);
    const saved = await Promise.race([next, new Promise((resolve) => setImmediate(() => resolve("still waiting")))]);
    stuck.mockRestore();
    expect(saved).toMatchObject({ booking: { time: "15:00" } });
  });

  it("keeps other specialists and other days free", async () => {
    await book();
    expect(await unavailable("5")).toEqual([]);
    expect(await unavailable(LASER, "2027-03-11")).toEqual([]);
  });

  it("treats specialists who share a Google Calendar as one person", async () => {
    const twin = await storage.createStaff({
      name: "სალომე",
      serviceCategory: "Pedicure",
      calendarId: "4",
      order: "9",
    });
    await book();
    expect((await book({ staffId: twin.id })).status).toBe(409);
    await storage.deleteStaff(twin.id);
  });

  it("frees the time when the owner rejects the request", async () => {
    const { body } = await book();
    await storage.rejectBooking(body.id, "");
    expect((await book()).status).toBe(201);
  });

  it("follows the owner's changes of time and length", async () => {
    const { body } = await book();
    await storage.modifyBooking(body.id, { time: "15:00", duration: "180" });
    expect((await book({ time: "13:30" })).status).toBe(201);
    expect((await book({ time: "17:30" })).status).toBe(409);
  });

  it("refuses a time that is busy in Google Calendar only", async () => {
    google.busy = { "4": [{ start: "2027-03-10T13:00:00+04:00", end: "2027-03-10T14:15:00+04:00" }] };
    expect(await unavailable()).toEqual(["12:00", "12:30", "13:00", "13:30", "14:00"]);
    expect((await book({ time: "12:30" })).status).toBe(409);
    expect((await book({ time: "14:30" })).status).toBe(201);
  });

  it.each([
    ["a whole day off", "2027-03-10T00:00:00+04:00", "2027-03-11T00:00:00+04:00"],
    ["a holiday that began days before", "2027-03-08T20:00:00+04:00", "2027-03-12T00:00:00+04:00"],
  ])("offers nothing on %s", async (_name, start, end) => {
    google.busy = { "4": [{ start, end }] };
    expect(await unavailable()).toHaveLength(18);
  });

  it("offers no time today that has passed or starts within the hour, Tbilisi time", async () => {
    expect(await unavailable(LASER, "2026-12-28")).toEqual([
      "10:00",
      "10:30",
      "11:00",
      "11:30",
      "12:00",
      "12:30",
      "13:00",
    ]);
    expect(await unavailable(LASER, "2026-12-27")).toHaveLength(18);
  });

  it.each([
    ["yesterday", { date: "2026-12-27" }],
    ["earlier today", { date: "2026-12-28", time: "11:30" }],
  ])("refuses a time that has passed: %s", async (_name, patch) => {
    expect((await book(patch)).status).toBe(409);
  });

  it.each([
    ["a time at night", { time: "03:00" }],
    ["a time between the slots", { time: "12:10" }],
    ["no time", { time: "" }],
    ["a word as time", { time: "banana" }],
    ["a day that does not exist", { date: "2027-02-30" }],
    ["a word as date", { date: "ხვალ" }],
    ["an email without @", { email: "nino.example.com" }],
    ["a short phone number", { phone: "555" }],
    ["an empty name", { fullName: "  " }],
    ["no service", { service: "" }],
    ["no specialist", { staffId: null }],
    ["an unknown specialist", { staffId: "nobody" }],
  ])("refuses %s", async (_name, patch) => {
    expect((await book(patch)).status).toBe(400);
    expect(await storage.getAllBookings()).toHaveLength(0);
  });

  it("answers 400 when free times are asked for a day that does not exist", async () => {
    expect((await fetch(`${base}/api/bookings/availability?date=2027-02-30&staffId=4`)).status).toBe(400);
  });
});
