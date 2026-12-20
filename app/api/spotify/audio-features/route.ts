import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getAudioFeatures } from "@/lib/spotify";

export async function GET(request: NextRequest) {
  const session = await auth();

  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (session.error === "RefreshAccessTokenError") {
    return NextResponse.json({ error: "TokenExpired" }, { status: 401 });
  }

  const ids = request.nextUrl.searchParams.get("ids");

  // Gracefully return an empty array when no IDs are provided
  if (!ids || ids.trim() === "") {
    return NextResponse.json({ features: [] });
  }

  const trackIds = ids
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);

  if (trackIds.length === 0) {
    return NextResponse.json({ features: [] });
  }

  // Enforce Spotify's hard limit of 100 IDs per call — clients should already
  // chunk, but we guard server-side too.
  if (trackIds.length > 100) {
    return NextResponse.json(
      { error: "Too many IDs — send at most 100 per request" },
      { status: 400 }
    );
  }

  try {
    const features = await getAudioFeatures(session.accessToken, trackIds);
    return NextResponse.json({ features });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("[/api/spotify/audio-features]", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
