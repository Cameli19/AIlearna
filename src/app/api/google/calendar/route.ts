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

  // If a live Google OAuth access token is provided, query Google Calendar API v3
  if (token && token.trim() !== "") {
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

      if (res.ok) {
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
            // All-day event (date format: YYYY-MM-DD)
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

          // Category classification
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
            summaryLower.includes("office") ||
            summaryLower.includes("tutoring")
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
            summary: item.summary || "Google Calendar Event",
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
          message: `Fetched ${items.length} live events from Google Calendar API`,
          count: items.length
        });
      } else {
        const errorText = await res.text().catch(() => "Unknown error");
        console.warn("Google Calendar API returned status:", res.status, errorText);
        return NextResponse.json(
          {
            items: [],
            error: `Google Calendar API returned status ${res.status}: ${errorText}`,
            status: res.status
          },
          { status: res.status }
        );
      }
    } catch (err: any) {
      console.error("Google Calendar API fetch error:", err);
      return NextResponse.json(
        {
          items: [],
          error: err?.message || "Failed to communicate with Google Calendar API"
        },
        { status: 502 }
      );
    }
  }

  // If no token is provided, return empty items list with informative message
  return NextResponse.json({
    items: [],
    message: "No Google OAuth token provided. Please sign into Google to pull your calendar events.",
    count: 0
  });
}
