import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const now = new Date();

  // Parse requested date range or default to current month
  const timeMinParam = searchParams.get("timeMin");
  const timeMaxParam = searchParams.get("timeMax");

  const startDate = timeMinParam ? new Date(timeMinParam) : new Date(now.getFullYear(), now.getMonth(), 1);
  const endDate = timeMaxParam ? new Date(timeMaxParam) : new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

  const timeMin = startDate.toISOString();
  const timeMax = endDate.toISOString();

  const authHeader = req.headers.get("authorization");
  const token =
    authHeader?.replace(/^Bearer\s+/i, "") ||
    searchParams.get("token") ||
    searchParams.get("accessToken");

  // If no token is provided, return empty items with clear message
  if (!token || token.trim() === "") {
    return NextResponse.json({
      items: [],
      error: "No Google account connected. Please sign in with Google to sync your calendar.",
      count: 0
    });
  }

  try {
    const res = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${encodeURIComponent(
        timeMin
      )}&timeMax=${encodeURIComponent(timeMax)}&singleEvents=true&orderBy=startTime`,
      {
        headers: {
          Authorization: `Bearer ${token.trim()}`
        }
      }
    );

    if (!res.ok) {
      const errBody = await res.text();
      console.error("Google Calendar API returned error:", res.status, errBody);
      
      let errMsg = "Unable to access your Google Calendar.";
      try {
        const parsed = JSON.parse(errBody);
        const gErr = parsed.error;
        if (gErr?.message) {
          if (gErr.message.includes("has not been used in project") || gErr.message.includes("is disabled")) {
            errMsg = "Google Calendar API is not enabled in your Google Cloud Project. Please enable 'Google Calendar API' in APIs & Services > Library in GCP.";
          } else if (res.status === 401) {
            errMsg = "Google Calendar authorization expired or revoked. Please sign out and sign in again.";
          } else if (res.status === 403) {
            errMsg = `Calendar access not granted: ${gErr.message}`;
          } else {
            errMsg = gErr.message;
          }
        }
      } catch {
        if (res.status === 401) {
          errMsg = "Google Calendar authorization expired. Please sign out and sign in again.";
        } else if (res.status === 403) {
          errMsg = "Calendar access not granted. Please ensure the Google Calendar API is enabled in your Google Cloud Console.";
        }
      }

      return NextResponse.json(
        {
          items: [],
          error: errMsg,
          details: errBody,
          count: 0
        },
        { status: res.status }
      );
    }

    const data = await res.json();
    const daysShort = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    const items = (data.items || []).map((item: any) => {
      let startTime = "09:00";
      let endTime = "10:00";
      let dayOfWeek = "Mon";
      let monthDate = "";

      if (item.start?.dateTime) {
        const startD = new Date(item.start.dateTime);
        dayOfWeek = daysShort[startD.getDay()];
        const hours = String(startD.getHours()).padStart(2, "0");
        const mins = String(startD.getMinutes()).padStart(2, "0");
        startTime = `${hours}:${mins}`;
        monthDate = `${startD.getFullYear()}-${String(startD.getMonth() + 1).padStart(2, "0")}-${String(startD.getDate()).padStart(2, "0")}`;
      } else if (item.start?.date) {
        monthDate = item.start.date;
        const parts = item.start.date.split("-").map(Number);
        if (parts.length === 3) {
          const startD = new Date(parts[0], parts[1] - 1, parts[2]);
          dayOfWeek = daysShort[startD.getDay()];
        }
        startTime = "09:00";
      }

      if (item.end?.dateTime) {
        const endD = new Date(item.end.dateTime);
        const hours = String(endD.getHours()).padStart(2, "0");
        const mins = String(endD.getMinutes()).padStart(2, "0");
        endTime = `${hours}:${mins}`;
      } else if (item.end?.date) {
        endTime = "17:00";
      }

      const summaryLower = (item.summary || "").toLowerCase();
      let category: "class" | "job" | "obligation" | "general" = "general";
      if (
        summaryLower.includes("lecture") ||
        summaryLower.includes("class") ||
        summaryLower.includes("lab") ||
        summaryLower.includes("seminar") ||
        summaryLower.includes("discussion") ||
        summaryLower.includes("quiz") ||
        summaryLower.includes("exam") ||
        summaryLower.includes("midterm")
      ) {
        category = "class";
      } else if (
        summaryLower.includes("shift") ||
        summaryLower.includes("work") ||
        summaryLower.includes("job") ||
        summaryLower.includes("barista") ||
        summaryLower.includes("office")
      ) {
        category = "job";
      } else if (
        summaryLower.includes("doctor") ||
        summaryLower.includes("dentist") ||
        summaryLower.includes("therapy") ||
        summaryLower.includes("appointment") ||
        summaryLower.includes("meeting")
      ) {
        category = "obligation";
      }

      return {
        id: item.id || `gcal-${Math.random().toString(36).substring(2, 9)}`,
        summary: item.summary || "(No Title)",
        dayOfWeek,
        monthDate,
        startTime,
        endTime,
        start: item.start,
        end: item.end,
        category,
        location: item.location || ""
      };
    });

    return NextResponse.json({
      items,
      source: "google_calendar_live",
      message: `Synchronized ${items.length} events from your Google Calendar`,
      count: items.length
    });
  } catch (err: any) {
    console.error("Google Calendar API live fetch failed:", err);
    return NextResponse.json(
      {
        items: [],
        error: "Failed to connect to Google Calendar API.",
        count: 0
      },
      { status: 500 }
    );
  }
}

