import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { reorderPlaylistTracks } from "@/lib/spotify";

export async function POST(request: NextRequest) {
  const session = await auth();

  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (session.error === "RefreshAccessTokenError") {
    return NextResponse.json({ error: "TokenExpired" }, { status: 401 });
  }

  try {
    const { playlistId, uris } = (await request.json()) as {
      playlistId: string;
      uris: string[];
    };

    if (!playlistId || !Array.isArray(uris) || uris.length === 0) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    await reorderPlaylistTracks(session.accessToken, playlistId, uris);
    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
