import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(request: NextRequest) {
  try {
    const key = process.env.HEYGEN_API_KEY;
    if (!key) return NextResponse.json({ error: "HEYGEN_API_KEY ontbreekt in Vercel Environment Variables." }, { status: 500 });
    const body = await request.json();
    const script = String(body.script || "").trim();
    const title = String(body.title || "SOP-instructievideo").slice(0, 180);
    const avatarId = String(body.avatarId || process.env.HEYGEN_AVATAR_ID || "").trim();
    const voiceId = String(body.voiceId || process.env.HEYGEN_VOICE_ID || "").trim();
    if (!script || script.length > 20000) return NextResponse.json({ error: "Script ontbreekt of is langer dan 20.000 tekens." }, { status: 400 });
    if (!avatarId || !voiceId) return NextResponse.json({ error: "Vul een HeyGen avatar ID en voice ID in." }, { status: 400 });

    const response = await fetch("https://api.heygen.com/v3/videos", {
      method: "POST",
      headers: { "x-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "avatar",
        avatar_id: avatarId,
        voice_id: voiceId,
        script,
        title,
        engine: { type: "heygen-avatar-6", motion_expressiveness: "less" },
        resolution: "1080p",
        aspect_ratio: "16:9",
        caption: { file_format: "srt", style: "default" },
        motion_prompt: "Speak clearly and calmly as a professional industrial safety instructor. Use restrained, confident gestures. Maintain a serious and reassuring tone."
      })
    });
    const data = await response.json();
    if (!response.ok) {
      console.error("HeyGen create error", data);
      return NextResponse.json({ error: data?.message || data?.error?.message || "HeyGen kon de video niet starten. Controleer avatar, voice, API-rechten en credits." }, { status: response.status });
    }
    const videoId = data?.data?.video_id || data?.video_id || data?.data?.id || data?.id;
    if (!videoId) return NextResponse.json({ error: "HeyGen gaf geen video-ID terug.", details: data }, { status: 502 });
    return NextResponse.json({ videoId, status: "processing" });
  } catch (error) {
    console.error("Video generation error", error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "Video-generatie mislukt." }, { status: 500 });
  }
}
