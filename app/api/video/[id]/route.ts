import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export async function GET(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const key = process.env.HEYGEN_API_KEY;
    if (!key) return NextResponse.json({ error: "HEYGEN_API_KEY ontbreekt." }, { status: 500 });
    const { id } = await context.params;
    const response = await fetch(`https://api.heygen.com/v3/videos/${encodeURIComponent(id)}`, {
      headers: { "x-api-key": key }, cache: "no-store"
    });
    const data = await response.json();
    if (!response.ok) return NextResponse.json({ error: data?.message || data?.error?.message || "Status kon niet worden opgehaald." }, { status: response.status });
    const video = data?.data || data;
    return NextResponse.json({
      status: video.status || "processing",
      videoUrl: video.video_url || video.url || null,
      captionedVideoUrl: video.captioned_video_url || null,
      error: video.failure_message || video.error || null
    });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Status ophalen mislukt." }, { status: 500 });
  }
}
