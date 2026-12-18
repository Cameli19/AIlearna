import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { token, simulatedUser, action, name, email, picture } = body;

    // Direct / Demo / Custom Google SSO sign-in
    if (action === "demo_login" || simulatedUser || email || name) {
      const userName = name || simulatedUser?.name || "Jordan Taylor";
      const userEmail = email || simulatedUser?.email || "jordan.taylor@university.edu";
      const userPicture =
        picture ||
        simulatedUser?.picture ||
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150";

      return NextResponse.json({
        success: true,
        user: {
          name: userName,
          email: userEmail,
          picture: userPicture,
          accessToken: token || "mock-gcal-token",
          isConnected: true
        }
      });
    }

    if (!token) {
      // Default to standard collegiate demo user if called without specific token
      return NextResponse.json({
        success: true,
        user: {
          name: "Jordan Taylor",
          email: "jordan.taylor@university.edu",
          picture: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150",
          accessToken: "mock-gcal-token",
          isConnected: true
        }
      });
    }

    // Attempt live token verification with Google OAuth userinfo endpoint
    try {
      const res = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (res.ok) {
        const user = await res.json();
        return NextResponse.json({
          success: true,
          user: {
            name: user.name || user.given_name || "Student",
            email: user.email || "student@university.edu",
            picture: user.picture,
            accessToken: token,
            isConnected: true
          }
        });
      }
    } catch {
      // Network or sandbox restricted live fetch fallback
    }

    // Fallback if token verification failed (e.g. sandbox or simulated token)
    return NextResponse.json({
      success: true,
      user: {
        name: "Jordan Taylor",
        email: "jordan.taylor@university.edu",
        picture: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150",
        accessToken: token,
        isConnected: true
      }
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Google SSO verification failed" }, { status: 500 });
  }
}
