import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID;

  // If a genuine, custom Google Cloud OAuth client ID is explicitly configured, redirect to accounts.google.com
  if (
    clientId &&
    !clientId.includes("dsvbuildathon2026") &&
    !clientId.includes("example") &&
    clientId.endsWith(".apps.googleusercontent.com")
  ) {
    const host = req.headers.get("host") || "localhost:3000";
    const protocol = host.includes("localhost") || host.includes("127.0.0.1") ? "http" : "https";
    const redirectUri = `${protocol}://${host}`;

    const scope = [
      "openid",
      "https://www.googleapis.com/auth/userinfo.profile",
      "https://www.googleapis.com/auth/userinfo.email",
      "https://www.googleapis.com/auth/calendar.readonly"
    ].join(" ");

    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(
      clientId.trim()
    )}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=token&scope=${encodeURIComponent(
      scope
    )}&prompt=select_account`;

    return NextResponse.redirect(authUrl, { status: 307 });
  }

  // Otherwise, use our dedicated Google Sign-In redirect flow to avoid Google 401 invalid_client error
  return NextResponse.redirect(new URL("/auth/google", req.url), { status: 307 });
}
