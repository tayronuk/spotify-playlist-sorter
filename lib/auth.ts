import NextAuth from "next-auth";
import { customFetch } from "next-auth";
import Spotify from "next-auth/providers/spotify";
import { ipv4Fetch } from "@/lib/ipv4-fetch";

declare module "next-auth" {
  interface Session {
    accessToken?: string;
    error?: string;
    user: {
      id?: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    accessToken?: string;
    refreshToken?: string;
    expiresAt?: number;
    error?: string;
    userId?: string;
  }
}

/** Spotify only accepts this exact host — never localhost. */
const AUTH_ORIGIN = "http://127.0.0.1:3000";
const SPOTIFY_CALLBACK_PATH = "/api/auth/callback/spotify";
const SPOTIFY_CALLBACK_URL = `${AUTH_ORIGIN}${SPOTIFY_CALLBACK_PATH}`;
const SPOTIFY_REDIRECT_PROXY = `${AUTH_ORIGIN}/api/auth`;

// Pin Auth.js server-side URL resolution (reqWithEnvURL, callbackUrl, redirects).
process.env.AUTH_URL = AUTH_ORIGIN;
process.env.NEXTAUTH_URL = AUTH_ORIGIN;

const SPOTIFY_SCOPES = [
  "user-read-email",
  "user-read-private",
  "playlist-read-private",
  "playlist-read-collaborative",
  "playlist-modify-public",
  "playlist-modify-private",
].join(" ");

function force127Origin(url: string): string {
  if (url.startsWith("/")) {
    return `${AUTH_ORIGIN}${url}`;
  }

  const parsed = new URL(url);
  if (parsed.hostname === "localhost") {
    parsed.hostname = "127.0.0.1";
  }
  return parsed.toString();
}

async function refreshAccessToken(token: {
  accessToken?: string;
  refreshToken?: string;
  expiresAt?: number;
  error?: string;
  userId?: string;
}) {
  try {
    const response = await ipv4Fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Basic ${Buffer.from(
          `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
        ).toString("base64")}`,
      },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: token.refreshToken ?? "",
      }),
    });

    const data = await response.json();

    if (!response.ok) throw data;

    return {
      ...token,
      accessToken: data.access_token as string,
      expiresAt: Math.floor(Date.now() / 1000) + (data.expires_in as number),
      refreshToken: (data.refresh_token as string | undefined) ?? token.refreshToken,
      error: undefined,
    };
  } catch {
    return { ...token, error: "RefreshAccessTokenError" as const };
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  redirectProxyUrl: SPOTIFY_REDIRECT_PROXY,
  providers: [
    Spotify({
      clientId:
        process.env.SPOTIFY_CLIENT_ID ?? process.env.AUTH_SPOTIFY_ID,
      clientSecret:
        process.env.SPOTIFY_CLIENT_SECRET ?? process.env.AUTH_SPOTIFY_SECRET,
      redirectProxyUrl: SPOTIFY_REDIRECT_PROXY,
      authorization: {
        url: "https://accounts.spotify.com/authorize",
        params: {
          scope: SPOTIFY_SCOPES,
          redirect_uri: SPOTIFY_CALLBACK_URL,
        },
      },
      token: {
        url: "https://accounts.spotify.com/api/token",
      },
      userinfo: {
        url: "https://api.spotify.com/v1/me",
      },
      [customFetch]: ipv4Fetch,
    }),
  ],
  session: { strategy: "jwt" },
  pages: {
    signIn: "/",
  },
  callbacks: {
    async redirect({ url, baseUrl }) {
      const normalizedBase = force127Origin(baseUrl);

      if (url.startsWith("/")) {
        return `${normalizedBase.replace(/\/$/, "")}${url}`;
      }

      return force127Origin(
        url.startsWith(baseUrl) ? url.replace(baseUrl, normalizedBase) : url
      );
    },
    async jwt({ token, account, profile }) {
      if (account && profile) {
        return {
          ...token,
          accessToken: account.access_token,
          refreshToken: account.refresh_token,
          expiresAt: account.expires_at,
          userId: (profile as { id?: string }).id,
          error: undefined,
        };
      }

      if (!token.expiresAt || Date.now() < token.expiresAt * 1000) {
        return token;
      }

      return refreshAccessToken(token);
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken;
      session.error = token.error;
      if (session.user && token.userId) {
        session.user.id = token.userId;
      }
      return session;
    },
  },
});
