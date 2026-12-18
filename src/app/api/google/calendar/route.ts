import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const timeMin = searchParams.get("timeMin") || new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();
  const timeMax = searchParams.get("timeMax") || new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0, 23, 59, 59).toISOString();
  const token = req.headers.get("authorization")?.replace("Bearer ", "");

  if (!token) {
    // Generate realistic Google Calendar university events for demo/unauthenticated mode
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    const sampleGoogleEvents = [
      {
        id: "gcal-1",
        summary: "MATH 240: Linear Algebra Lecture",
        start: { dateTime: new Date(year, month, 15, 9, 30).toISOString() },
        end: { dateTime: new Date(year, month, 15, 11, 0).toISOString() },
        category: "class",
        location: "Hall B Room 204"
      },
      {
        id: "gcal-2",
        summary: "Campus Library Work Shift",
        start: { dateTime: new Date(year, month, 16, 14, 0).toISOString() },
        end: { dateTime: new Date(year, month, 16, 18, 0).toISOString() },
        category: "job",
        location: "Main Campus Library"
      },
      {
        id: "gcal-3",
        summary: "CHEM 101 Discussion Section",
        start: { dateTime: new Date(year, month, 18, 11, 0).toISOString() },
        end: { dateTime: new Date(year, month, 18, 12, 15).toISOString() },
        category: "class",
        location: "Science Complex 102"
      },
      {
        id: "gcal-4",
        summary: "Academic Advising Check-in",
        start: { dateTime: new Date(year, month, 22, 15, 30).toISOString() },
        end: { dateTime: new Date(year, month, 22, 16, 15).toISOString() },
        category: "obligation",
        location: "Student Services Bldg"
      },
      {
        id: "gcal-5",
        summary: "Campus Job / Barista Shift",
        start: { dateTime: new Date(year, month, 24, 16, 0).toISOString() },
        end: { dateTime: new Date(year, month, 24, 20, 0).toISOString() },
        category: "job",
        location: "Student Union Coffee Shop"
      }
    ];

    return NextResponse.json({
      items: sampleGoogleEvents,
      source: "mock_demo",
      message: "Fetched sample Google Calendar monthly events."
    });
  }

  try {
    const res = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${encodeURIComponent(timeMin)}&timeMax=${encodeURIComponent(timeMax)}&singleEvents=true&orderBy=startTime`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    if (!res.ok) {
      const errorText = await res.text();
      return NextResponse.json({ error: "Failed to fetch from Google Calendar API", details: errorText }, { status: res.status });
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: "Google Calendar API request failed", details: String(error) }, { status: 500 });
  }
}
