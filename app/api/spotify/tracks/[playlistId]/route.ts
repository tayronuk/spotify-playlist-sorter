import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getPlaylistTracks } from "@/lib/spotify";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ playlistId: string }> }
) {
  const session = await auth();

  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (session.error === "RefreshAccessTokenError") {
    return NextResponse.json({ error: "TokenExpired" }, { status: 401 });
  }

  const { playlistId } = await params;

  if (!playlistId) {
    return NextResponse.json({ error: "Missing playlistId" }, { status: 400 });
  }

  try {
    const items = await getPlaylistTracks(session.accessToken, playlistId);
    return NextResponse.json({ items });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[/api/spotify/tracks/${playlistId}]`, message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
