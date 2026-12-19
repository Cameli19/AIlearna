"use client";

import React, { useEffect, useRef, useState } from "react";
import { GoogleUserProfile } from "@/types/domain";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: any) => void;
          renderButton: (parent: HTMLElement, options: any) => void;
          prompt: () => void;
        };
        oauth2: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: any) => void;
            error_callback?: (err: any) => void;
          }) => {
            requestAccessToken: (overrideConfig?: any) => void;
          };
        };
      };
    };
  }
}

interface GoogleSignInButtonProps {
  onSuccess: (user: GoogleUserProfile) => void;
  onError?: (err: string) => void;
  theme?: "outline" | "filled_blue" | "filled_black";
  size?: "large" | "medium" | "small";
  text?: "signin_with" | "signup_with" | "continue_with" | "signin";
  shape?: "rectangular" | "pill" | "circle" | "square";
  width?: number | string;
  scope?: string;
}

export const GoogleSignInButton: React.FC<GoogleSignInButtonProps> = ({
  onSuccess,
  onError,
  theme = "outline",
  size = "medium",
  text = "signin_with",
  shape = "rectangular",
  width,
  scope = "openid https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/calendar.readonly"
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [clientId, setClientId] = useState<string>("");
  const [sdkReady, setSdkReady] = useState(false);

  useEffect(() => {
    // Read Client ID from env or localStorage
    const envId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";
    const customId = typeof window !== "undefined" ? localStorage.getItem("ailearna_google_client_id") || "" : "";
    const activeId = customId || envId;

    if (activeId && activeId.endsWith(".apps.googleusercontent.com")) {
      setClientId(activeId);
    } else {
      fetch("/api/google/config")
        .then((r) => r.json())
        .then((data) => {
          if (data?.clientId && data.clientId.endsWith(".apps.googleusercontent.com")) {
            setClientId(data.clientId);
          }
        })
        .catch((err) => console.warn("Could not fetch server client ID in GoogleSignInButton:", err));
    }
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    const checkSdk = () => {
      if (typeof window !== "undefined" && window.google?.accounts?.id && window.google?.accounts?.oauth2) {
        setSdkReady(true);
        if (interval) clearInterval(interval);
      }
    };

    checkSdk();
    interval = setInterval(checkSdk, 300);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!sdkReady || !containerRef.current || !clientId) return;

    // Check if client ID is valid format
    if (!clientId.endsWith(".apps.googleusercontent.com") || clientId.includes("dsvbuildathon2026")) {
      return;
    }

    try {
      // 1. Initialize Google Identity Services for ID Token authentication
      window.google!.accounts.id.initialize({
        client_id: clientId.trim(),
        callback: async (response: any) => {
          if (response?.credential) {
            try {
              const res = await fetch("/api/google/auth", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ credential: response.credential })
              });
              const data = await res.json();
              if (data.success && data.user) {
                // Request access token for Calendar API if needed
                try {
                  const tokenClient = window.google!.accounts.oauth2.initTokenClient({
                    client_id: clientId.trim(),
                    scope: scope,
                    callback: (tokenRes: any) => {
                      if (tokenRes?.access_token) {
                        data.user.accessToken = tokenRes.access_token;
                        onSuccess(data.user);
                      } else {
                        onSuccess(data.user);
                      }
                    }
                  });
                  tokenClient.requestAccessToken({ prompt: "" });
                } catch {
                  onSuccess(data.user);
                }
              } else if (onError) {
                onError(data.error || "Authentication failed.");
              }
            } catch (err: any) {
              if (onError) onError(err.message || "Failed to authenticate with Google.");
            }
          }
        }
      });

      // Clear container and render button
      containerRef.current.innerHTML = "";
      window.google!.accounts.id.renderButton(containerRef.current, {
        theme,
        size,
        text,
        shape,
        width: width ? Number(width) : undefined
      });
    } catch (err) {
      console.error("Error rendering Google Sign-In button:", err);
    }
  }, [sdkReady, clientId, theme, size, text, shape, width, scope, onSuccess, onError]);

  // If Client ID is placeholder, render fallback interactive button that handles setup
  const isPlaceholder = !clientId || clientId.includes("dsvbuildathon2026") || !clientId.endsWith(".apps.googleusercontent.com");

  if (isPlaceholder) {
    return null;
  }

  return <div ref={containerRef} className="inline-block" />;
};
