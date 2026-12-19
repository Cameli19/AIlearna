import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { token } = body;

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          error: "No Google OAuth token provided. Please sign into your Google account from scratch."
        },
        { status: 400 }
      );
    }

    // Verify token directly against Google's OAuth 2.0 userinfo endpoint
    const res = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!res.ok) {
      return NextResponse.json(
        {
          success: false,
          error: "Google OAuth token verification failed or expired. Please sign in with your Google account."
        },
        { status: 401 }
      );
    }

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
        picture: googleUser.picture,
        accessToken: token,
        isConnected: true
      }
    });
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
