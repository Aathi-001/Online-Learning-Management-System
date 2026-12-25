import { buttonClass } from "@/components/ui/styles";
import type { Lesson } from "@/lib/courses/types";
import { parseVideo } from "@/lib/courses/video";

/** Plays YouTube links and video files. Other links open in a new tab. */
export function LessonVideo({ lesson }: { lesson: Lesson }) {
  const video = lesson.videoUrl ? parseVideo(lesson.videoUrl) : null;

  return (
    <div className="aspect-video w-full overflow-hidden rounded-2xl bg-slate-900">
      {video?.kind === "youtube" && (
        <iframe
          key={lesson.id}
          src={video.embedUrl}
          title={`Video: ${lesson.title}`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          // YouTube refuses to play when it can't see which site embeds it.
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="size-full"
        />
      )}
      {video?.kind === "file" && (
        <video
          key={lesson.id}
          src={video.url}
          controls
          playsInline
          preload="metadata"
          aria-label={`Video: ${lesson.title}`}
          className="size-full"
        />
      )}
      {(!video || video.kind === "link") && (
        <div className="flex size-full flex-col items-center justify-center gap-4 p-4 text-center text-slate-300">
          {video ? (
            <>
              <p>This video opens on another site.</p>
              <a
                href={video.url}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClass.blue}
              >
                Open video
              </a>
            </>
          ) : (
            <p>This lesson has no video.</p>
          )}
        </div>
      )}
    </div>
  );
}
