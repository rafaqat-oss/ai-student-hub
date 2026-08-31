/* ============================================================
   YouTube integration — official embedding & metadata only.
   We NEVER download or re-host video content. Videos are shown
   through youtube-nocookie embeds and linked via youtube.com.
   ============================================================ */

export type VideoStatus = "active" | "unavailable" | "private" | "removed";

export interface VideoMeta {
  videoId: string;
  title: string;
  channel: string;
  channelUrl?: string;
  thumbnail: string;
  durationSec: number | null;
  publishedAt?: string;
  status: VideoStatus;
}

const ID_RE = /^[A-Za-z0-9_-]{11}$/;

/** Parse a YouTube video URL, raw 11-char ID, or playlist URL. */
export function parseYouTubeInput(input: string): { type: "video" | "playlist"; id: string } | null {
  const raw = input.trim();
  if (!raw) return null;
  if (ID_RE.test(raw)) return { type: "video", id: raw };
  try {
    const url = new URL(raw.includes("://") ? raw : `https://${raw}`);
    const host = url.hostname.replace(/^www\.|^m\./, "");
    if (host === "youtu.be") {
      const id = url.pathname.slice(1).split("/")[0];
      return ID_RE.test(id) ? { type: "video", id } : null;
    }
    if (host.endsWith("youtube.com")) {
      const v = url.searchParams.get("v");
      if (v && ID_RE.test(v)) return { type: "video", id: v };
      const list = url.searchParams.get("list");
      if (list && /^PL[\w-]{10,}$|^UU[\w-]{10,}$/.test(list)) return { type: "playlist", id: list };
      // /embed/ID or /shorts/ID
      const parts = url.pathname.split("/").filter(Boolean);
      if ((parts[0] === "embed" || parts[0] === "shorts" || parts[0] === "live") && parts[1] && ID_RE.test(parts[1])) {
        return { type: "video", id: parts[1] };
      }
    }
  } catch {
    return null;
  }
  return null;
}

export const thumbUrl = (videoId: string, q: "default" | "mq" | "hq" | "max" = "hq") =>
  `https://i.ytimg.com/vi/${videoId}/${q === "default" ? "default" : q === "mq" ? "mqdefault" : q === "max" ? "maxresdefault" : "hqdefault"}.jpg`;

export const watchUrl = (videoId: string) => `https://www.youtube.com/watch?v=${videoId}`;
export const playlistUrl = (playlistId: string) => `https://www.youtube.com/playlist?list=${playlistId}`;
export const embedUrl = (videoId: string) =>
  `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1&color=white`;

/** Parse ISO 8601 durations like PT1H2M3S → seconds. */
export function parseISODuration(iso: string): number {
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return 0;
  return (Number(m[1] ?? 0) * 3600) + (Number(m[2] ?? 0) * 60) + Number(m[3] ?? 0);
}

export function fmtDuration(sec: number | null): string {
  if (!sec || sec <= 0) return "—";
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
}

const YT_API_KEY = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_YOUTUBE_API_KEY ?? "";

/**
 * Fetch real metadata. Priority:
 * 1. YouTube Data API v3 (if VITE_YOUTUBE_API_KEY is configured)
 * 2. Official oEmbed endpoint (CORS-enabled, no key required)
 * Returns null when nothing could be verified — the admin then
 * enters metadata manually (we never invent channel information).
 */
export async function fetchVideoMeta(videoId: string): Promise<VideoMeta | null> {
  // 1) Data API
  if (YT_API_KEY) {
    try {
      const res = await fetch(
        `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails&id=${encodeURIComponent(videoId)}&key=${encodeURIComponent(YT_API_KEY)}`
      );
      if (res.ok) {
        const data = await res.json();
        const item = data?.items?.[0];
        if (item) {
          return {
            videoId,
            title: String(item.snippet?.title ?? "Untitled video"),
            channel: String(item.snippet?.channelTitle ?? "Unknown channel"),
            channelUrl: item.snippet?.channelId ? `https://www.youtube.com/channel/${item.snippet.channelId}` : undefined,
            thumbnail: thumbUrl(videoId),
            durationSec: item.contentDetails?.duration ? parseISODuration(item.contentDetails.duration) : null,
            publishedAt: item.snippet?.publishedAt,
            status: "active",
          };
        }
        return { videoId, title: "", channel: "", thumbnail: thumbUrl(videoId), durationSec: null, status: "removed" };
      }
    } catch {
      /* fall through to oEmbed */
    }
  }
  // 2) oEmbed (official, no key)
  try {
    const res = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl(videoId))}&format=json`);
    if (res.ok) {
      const data = await res.json();
      return {
        videoId,
        title: String(data.title ?? "Untitled video"),
        channel: String(data.author_name ?? "Unknown channel"),
        channelUrl: typeof data.author_url === "string" && data.author_url.startsWith("http") ? data.author_url : undefined,
        thumbnail: thumbUrl(videoId),
        durationSec: null, // oEmbed doesn't provide duration — admin can fill it manually
        status: "active",
      };
    }
    const status: VideoStatus = res.status === 401 || res.status === 403 ? "private" : res.status === 404 ? "removed" : "unavailable";
    return { videoId, title: "", channel: "", thumbnail: thumbUrl(videoId), durationSec: null, status };
  } catch {
    return { videoId, title: "", channel: "", thumbnail: thumbUrl(videoId), durationSec: null, status: "unavailable" };
  }
}

/** Quick availability check used by the admin video manager. */
export async function checkAvailability(videoId: string): Promise<VideoStatus> {
  const meta = await fetchVideoMeta(videoId);
  return meta?.status ?? "unavailable";
}
