import type { CourseInput, LessonInput } from "@/lib/courses/types";

// The database checks the same limits (see supabase/migrations/0002_courses.sql).
export const MAX_TITLE_LENGTH = 150;
export const MAX_TRACK_LENGTH = 60;
export const MAX_DESCRIPTION_LENGTH = 5000;
const MAX_URL_LENGTH = 2000;

const DURATION_PATTERN = /^(\d{1,2}:[0-5]\d|\d{1,3}):[0-5]\d$/;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_PATTERN.test(value);
}

type Errors<Input> = Partial<Record<keyof Input, string>>;
type Checked<Input, Row> =
  | { row: Row; fieldErrors?: undefined }
  | { row?: undefined; fieldErrors: Errors<Input> };

/** Values come from the browser, so they may not be what the types promise. */
function clean(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function checkText(
  value: string,
  { label, max, required }: { label: string; max: number; required?: boolean },
): string | undefined {
  if (required && !value) return `Enter a ${label}.`;
  if (value.length > max) return `Use up to ${max} characters.`;
}

/** Accepts https links, and adds "https://" when it was left out. */
function checkUrl(value: string): { url: string | null; error?: string } {
  if (!value) return { url: null };
  const error = "Enter a full link that starts with https://.";
  const text = /^[a-z][a-z\d+.-]*:/i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(text);
    return url.protocol === "https:" &&
      url.hostname.includes(".") &&
      url.href.length <= MAX_URL_LENGTH
      ? { url: url.href }
      : { url: null, error };
  } catch {
    return { url: null, error };
  }
}

function result<Input, Row>(
  row: Row,
  errors: Errors<Input>,
): Checked<Input, Row> {
  return Object.values(errors).some(Boolean) ? { fieldErrors: errors } : { row };
}

export function checkCourse(input: CourseInput) {
  const title = clean(input.title);
  const description = clean(input.description);
  const track = clean(input.track);
  const thumbnail = checkUrl(clean(input.thumbnailUrl));
  const status = input.status === "published" ? "published" : "draft";

  return result<CourseInput, object>(
    { title, description, track, thumbnail_url: thumbnail.url, status },
    {
      title: checkText(title, {
        label: "title",
        max: MAX_TITLE_LENGTH,
        required: true,
      }),
      // The database checks that the track exists.
      track: track ? undefined : "Choose a track.",
      description: checkText(description, {
        label: "description",
        max: MAX_DESCRIPTION_LENGTH,
      }),
      thumbnailUrl: thumbnail.error,
    },
  );
}

export function checkTrackName(value: unknown) {
  const name = clean(value).replace(/\s+/g, " ");
  const error = checkText(name, {
    label: "track name",
    max: MAX_TRACK_LENGTH,
    required: true,
  });
  return { name, error };
}

export function checkLesson(input: LessonInput) {
  const title = clean(input.title);
  const description = clean(input.description);
  const video = checkUrl(clean(input.videoUrl));
  const pdf = checkUrl(clean(input.pdfUrl));
  const duration = clean(input.duration);

  return result<LessonInput, object>(
    {
      title,
      description,
      video_url: video.url,
      pdf_url: pdf.url,
      duration: duration || null,
    },
    {
      title: checkText(title, {
        label: "title",
        max: MAX_TITLE_LENGTH,
        required: true,
      }),
      description: checkText(description, {
        label: "description",
        max: MAX_DESCRIPTION_LENGTH,
      }),
      videoUrl: video.error,
      pdfUrl: pdf.error,
      duration:
        duration && !DURATION_PATTERN.test(duration)
          ? "Use minutes and seconds, like 12:30."
          : undefined,
    },
  );
}
