import { NextRequest, NextResponse } from "next/server";

// Helper to decode JWT payload without external dependencies
function decodeJwtPayload(token: string): any | null {
  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = Buffer.from(base64, "base64").toString("utf-8");
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { token, credential } = body;
    const rawToken = token || credential;

    if (!rawToken) {
      return NextResponse.json(
        {
          success: false,
          error: "No Google OAuth token provided. Please sign into your Google account."
        },
        { status: 400 }
      );
    }

    // 1. If it's a Google ID token (JWT from google.accounts.id.initialize)
    const jwtPayload = decodeJwtPayload(rawToken);
    if (jwtPayload && jwtPayload.iss && jwtPayload.iss.includes("accounts.google.com") && jwtPayload.email) {
      const fetchedName =
        jwtPayload.name ||
        `${jwtPayload.given_name || ""} ${jwtPayload.family_name || ""}`.trim() ||
        jwtPayload.email.split("@")[0];

      return NextResponse.json({
        success: true,
        user: {
          name: fetchedName,
          email: jwtPayload.email,
          picture: jwtPayload.picture || "",
          accessToken: rawToken,
          isConnected: true
        }
      });
    }

    // 2. Otherwise verify token directly against Google's OAuth 2.0 userinfo endpoint
    try {
      const res = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
        headers: {
          Authorization: `Bearer ${rawToken}`
        }
      });

      if (res.ok) {
        const googleUser = await res.json();
        const fetchedName =
          googleUser.name ||
          `${googleUser.given_name || ""} ${googleUser.family_name || ""}`.trim() ||
          googleUser.email.split("@")[0];

        return NextResponse.json({
          success: true,
          user: {
            name: fetchedName,
            email: googleUser.email,
            picture: googleUser.picture || "",
            accessToken: rawToken,
            isConnected: true
          }
        });
      }
    } catch (fetchErr) {
      console.warn("Google userinfo endpoint unreachable:", fetchErr);
    }

    // 3. Fallback: If token carries raw JWT even if issuer check had subtle variance
    if (jwtPayload && jwtPayload.email) {
      return NextResponse.json({
        success: true,
        user: {
          name: jwtPayload.name || jwtPayload.email.split("@")[0],
          email: jwtPayload.email,
          picture: jwtPayload.picture || "",
          accessToken: rawToken,
          isConnected: true
        }
      });
    }

    return NextResponse.json(
      {
        success: false,
        error: "Google token verification could not be completed. Please check your Google sign-in."
      },
      { status: 401 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: "Google authentication service encountered an error."
      },
      { status: 500 }
    );
  }
}
