import { halfHours, studioTime } from "@shared/booking";
import { google } from "googleapis";

let calendarClient: ReturnType<typeof google.calendar> | null = null;

export async function getGoogleCalendarClient() {
  if (calendarClient) {
    return calendarClient;
  }

  // Use a Service Account JSON for server-to-server auth without expiration.
  // The JSON file contents should be base64 encoded into process.env.GOOGLE_CALENDAR_SERVICE_ACCOUNT
  if (!process.env.GOOGLE_CALENDAR_SERVICE_ACCOUNT) {
    throw new Error("Google Calendar not configured: Missing GOOGLE_CALENDAR_SERVICE_ACCOUNT in .env");
  }

  try {
    // Decode base64 to JSON string
    const decodedKey = Buffer.from(process.env.GOOGLE_CALENDAR_SERVICE_ACCOUNT, "base64").toString("utf-8");
    const credentials = JSON.parse(decodedKey);

    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ["https://www.googleapis.com/auth/calendar"],
    });

    calendarClient = google.calendar({ version: "v3", auth });
    return calendarClient;
  } catch (err) {
    console.error(
      "Failed to parse GOOGLE_CALENDAR_SERVICE_ACCOUNT. Make sure it's a valid Base64 string of the JSON key",
      err,
    );
    throw new Error("Invalid Google Calendar credentials configuration");
  }
}

// Create a calendar event for a booking
export async function createCalendarEvent(
  calendarId: string,
  summary: string,
  description: string,
  startTime: string,
  endTime: string,
  attendeeEmail?: string,
) {
  try {
    const calendar = await getGoogleCalendarClient();

    const event = {
      summary,
      description,
      start: {
        dateTime: startTime,
        timeZone: "Asia/Tbilisi",
      },
      end: {
        dateTime: endTime,
        timeZone: "Asia/Tbilisi",
      },
      // Removed attendees to avoid 'Domain-Wide Delegation of Authority' Errors for Service Accounts
      reminders: {
        useDefault: false,
        overrides: [
          { method: "email", minutes: 24 * 60 }, // 1 day before
          { method: "popup", minutes: 60 }, // 1 hour before
        ],
      },
    };

    const response = await calendar.events.insert({
      calendarId,
      requestBody: event,
      // Removed sendUpdates: 'all' to avoid error
    });

    return response.data;
  } catch (error) {
    console.error("Error creating calendar event:", error);
    throw error;
  }
}

// Delete a calendar event
export async function deleteCalendarEvent(calendarId: string, eventId: string) {
  try {
    const calendar = await getGoogleCalendarClient();

    await calendar.events.delete({
      calendarId,
      eventId,
      // Removed sendUpdates: 'all' to avoid permissions error
    });

    console.log(`Deleted calendar event ${eventId} from calendar ${calendarId}`);
  } catch (error) {
    console.error("Error deleting calendar event:", error);
    throw error;
  }
}

// Check availability for a specific calendar on a given date
export async function checkCalendarAvailability(calendarId: string, date: string) {
  try {
    const calendar = await getGoogleCalendarClient();

    const timeMin = new Date(`${date}T00:00:00+04:00`).toISOString();
    const timeMax = new Date(`${date}T23:59:59+04:00`).toISOString();

    const response = await calendar.events.list({
      calendarId,
      timeMin,
      timeMax,
      singleEvents: true,
      orderBy: "startTime",
    });

    return response.data.items || [];
  } catch (error) {
    console.error("Error checking calendar availability:", error);
    throw error;
  }
}

// Get all available calendars
export async function listCalendars() {
  try {
    const calendar = await getGoogleCalendarClient();

    const response = await calendar.calendarList.list();
    return response.data.items || [];
  } catch (error) {
    console.error("Error listing calendars:", error);
    throw error;
  }
}

// Get busy time slots from Google Calendar for multiple calendars
export async function getCalendarBusySlots(calendarIds: string[], date: string): Promise<Set<string>> {
  try {
    if (!calendarIds || calendarIds.length === 0) {
      return new Set<string>();
    }

    const calendar = await getGoogleCalendarClient();

    // Use freebusy query for efficient batch checking
    const timeMin = new Date(`${date}T00:00:00+04:00`).toISOString();
    const timeMax = new Date(`${date}T23:59:59+04:00`).toISOString();

    const response = await calendar.freebusy.query(
      { requestBody: { timeMin, timeMax, items: calendarIds.map((id) => ({ id })) } },
      { timeout: 5000 }, // a booking waits for this answer
    );

    // Minutes into this day in Tbilisi. A day off can begin before it and end after it.
    const minuteOfDay = (iso: string) =>
      Math.min(24 * 60, Math.max(0, (Date.parse(iso) - studioTime(date, "00:00")) / 60_000));

    const busySlots = new Set<string>();
    for (const { busy } of Object.values(response.data.calendars ?? {})) {
      for (const { start, end } of busy ?? []) {
        if (!start || !end) continue;
        for (const slot of halfHours(minuteOfDay(start), minuteOfDay(end))) busySlots.add(slot);
      }
    }

    return busySlots;
  } catch (error) {
    console.error("Error getting calendar busy slots:", error);
    // Return empty set on error to prevent blocking all bookings
    return new Set<string>();
  }
}

// Test if the service account can access a specific calendar
export async function testCalendarAccess(
  calendarId: string,
): Promise<{ success: boolean; error?: string; calendarSummary?: string }> {
  try {
    const calendar = await getGoogleCalendarClient();

    const response = await calendar.events.list({
      calendarId,
      maxResults: 1,
      timeMin: new Date().toISOString(),
    });

    return {
      success: true,
      calendarSummary: response.data.summary || "No summary",
    };
  } catch (error: any) {
    const errorMessage = error?.message || String(error);
    const statusCode = error?.code || error?.response?.status;

    return {
      success: false,
      error: `[${statusCode || "UNKNOWN"}] ${errorMessage}`,
    };
  }
}
