import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { token, simulatedUser } = body;

    if (simulatedUser) {
      // Local Google SSO simulator for privacy-friendly demo or direct sign-in
      return NextResponse.json({
        user: {
          name: simulatedUser.name || "Jordan Taylor",
          email: simulatedUser.email || "jordan.taylor@university.edu",
          picture: simulatedUser.picture || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150",
          isConnected: true
        }
      });
    }

    if (!token) {
      return NextResponse.json({ error: "Missing token" }, { status: 400 });
    }

    const res = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!res.ok) {
      return NextResponse.json({ error: "Failed to verify token with Google" }, { status: 401 });
    }

    const user = await res.json();
    return NextResponse.json({
      user: {
        name: user.name || user.given_name || "Student",
        email: user.email,
        picture: user.picture,
        accessToken: token,
        isConnected: true
      }
    });
  } catch (error) {
    return NextResponse.json({ error: "Google SSO verification failed" }, { status: 500 });
  }
}
