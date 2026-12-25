import { buttonClass } from "@/components/ui/styles";
import { parseVideo } from "@/lib/courses/video";

/** Plays YouTube links and video files. Other links open in a new tab. */
export function LessonVideo({ url, title }: { url: string; title: string }) {
  const video = parseVideo(url);
  if (!video) return null;

  return (
    <div className="aspect-video w-full overflow-hidden rounded-2xl bg-slate-900">
      {video.kind === "youtube" && (
        <iframe
          src={video.embedUrl}
          title={`Video: ${title}`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          // YouTube refuses to play when it can't see which site embeds it.
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="size-full"
        />
      )}
      {video.kind === "file" && (
        <video
          src={video.url}
          controls
          playsInline
          preload="metadata"
          aria-label={`Video: ${title}`}
          className="size-full"
        />
      )}
      {video.kind === "link" && (
        <div className="flex size-full flex-col items-center justify-center gap-4 p-4 text-center text-slate-300">
          <p>This video opens on another site.</p>
          <a
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass.blue}
          >
            Open video
          </a>
        </div>
      )}
    </div>
  );
}
