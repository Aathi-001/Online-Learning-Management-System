export type VideoSource =
  | { kind: "youtube"; embedUrl: string }
  | { kind: "file"; url: string }
  /** A page that can't be played inside the app. */
  | { kind: "link"; url: string };

const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
]);
const VIDEO_ID_PATTERN = /^[\w-]{11}$/;

function youTubeId(url: URL): string | null {
  const [first = "", second = ""] = url.pathname.split("/").filter(Boolean);
  let id: string | null = null;
  if (url.hostname === "youtu.be") {
    id = first;
  } else if (YOUTUBE_HOSTS.has(url.hostname)) {
    id = ["embed", "shorts", "live", "v"].includes(first)
      ? second
      : url.searchParams.get("v");
  }
  return id && VIDEO_ID_PATTERN.test(id) ? id : null;
}

/** Reads a start time such as "90", "90s" or "1h2m3s". */
function startSeconds(value: string | null): number {
  const match = value?.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/);
  if (!match) return 0;
  const [hours, minutes, seconds] = match.slice(1).map((part) => +(part ?? 0));
  return hours * 3600 + minutes * 60 + seconds;
}

/** Decides how to show a lesson's video link. */
export function parseVideo(value: string): VideoSource | null {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;

  const id = youTubeId(url);
  if (id) {
    const embed = new URL(`https://www.youtube-nocookie.com/embed/${id}`);
    embed.searchParams.set("rel", "0");
    const start = startSeconds(
      url.searchParams.get("t") ?? url.searchParams.get("start"),
    );
    if (start > 0) embed.searchParams.set("start", String(start));
    return { kind: "youtube", embedUrl: embed.href };
  }
  if (/\.(mp4|m4v|webm|ogv|mov)$/i.test(url.pathname)) {
    return { kind: "file", url: url.href };
  }
  return { kind: "link", url: url.href };
}
