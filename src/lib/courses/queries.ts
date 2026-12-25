import "server-only";

import type { PostgrestError } from "@supabase/supabase-js";
import { cache } from "react";
import type {
  AdminCourse,
  AdminStats,
  CatalogCourse,
  Course,
  CourseWithLessons,
  Track,
} from "@/lib/courses/types";
import { isUuid } from "@/lib/courses/validation";
import { createClient } from "@/lib/supabase/server";

// Every query runs as the signed-in user, so row level security applies.

const COURSE_COLUMNS =
  "id, title, description, track, thumbnailUrl:thumbnail_url, status";

function fail(what: string, error: PostgrestError): never {
  // The codes for a table that does not exist.
  const hint = ["PGRST205", "PGRST200", "42P01"].includes(error.code)
    ? " Have all the files in supabase/migrations been run?"
    : "";
  throw new Error(
    `Could not load ${what}.${hint} (${error.code}: ${error.message})`,
  );
}

/** Oldest first. Signed-out visitors can read these too, to register. */
export async function getTracks(): Promise<Track[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tracks")
    .select("id, name")
    .order("created_at")
    .order("name")
    .overrideTypes<Track[], { merge: false }>();
  if (error) fail("the tracks", error);
  return data;
}

export async function getAdminStats(): Promise<AdminStats> {
  const supabase = await createClient();
  const countRows = (table: string) =>
    supabase.from(table).select("*", { count: "exact", head: true });

  const results = await Promise.all([
    countRows("courses").eq("status", "published"),
    countRows("courses").eq("status", "draft"),
    countRows("lessons"),
    countRows("enrollments"),
    countRows("profiles").eq("role", "student"),
  ]);
  const [published, drafts, lessons, enrollments, students] = results.map(
    ({ count, error }) => {
      if (error) fail("the statistics", error);
      return count ?? 0;
    },
  );
  return { published, drafts, lessons, enrollments, students };
}

export async function getAdminCourses(): Promise<AdminCourse[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("courses")
    .select(`${COURSE_COLUMNS}, updatedAt:updated_at, lessons(count)`)
    .order("updated_at", { ascending: false })
    .overrideTypes<
      (Course & { updatedAt: string; lessons: { count: number }[] })[],
      { merge: false }
    >();
  if (error) fail("the courses", error);
  return data.map(({ lessons, ...course }) => ({
    ...course,
    lessonCount: lessons[0]?.count ?? 0,
  }));
}

/**
 * Published courses, plus the unpublished ones that this user is still enrolled
 * in. Admins can read drafts too, so those are left out here.
 */
export async function getCatalog(userId: string): Promise<CatalogCourse[]> {
  const supabase = await createClient();
  const [courses, enrollments] = await Promise.all([
    supabase
      .from("courses")
      .select(`${COURSE_COLUMNS}, lessons(video_url, pdf_url)`)
      .order("created_at", { ascending: false })
      .overrideTypes<
        (Course & {
          lessons: { video_url: string | null; pdf_url: string | null }[];
        })[],
        { merge: false }
      >(),
    supabase
      .from("enrollments")
      .select("course_id")
      .eq("student_id", userId)
      .overrideTypes<{ course_id: string }[], { merge: false }>(),
  ]);
  if (courses.error) fail("the courses", courses.error);
  if (enrollments.error) fail("the enrollments", enrollments.error);

  const enrolledIds = new Set(enrollments.data.map((row) => row.course_id));
  return courses.data
    .map(({ lessons, ...course }) => ({
      ...course,
      lessonCount: lessons.length,
      hasVideos: lessons.some((lesson) => lesson.video_url),
      hasPdfs: lessons.some((lesson) => lesson.pdf_url),
      enrolled: enrolledIds.has(course.id),
    }))
    .filter((course) => course.status === "published" || course.enrolled);
}

/** Returns null when the course doesn't exist or this user may not see it. */
export const getCourse = cache(
  async (id: string): Promise<CourseWithLessons | null> => {
    if (!isUuid(id)) return null;
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("courses")
      .select(
        `${COURSE_COLUMNS}, lessons(id, title, description, videoUrl:video_url, pdfUrl:pdf_url, duration)`,
      )
      .eq("id", id)
      .order("order_index", { referencedTable: "lessons" })
      .order("created_at", { referencedTable: "lessons" })
      .maybeSingle()
      .overrideTypes<CourseWithLessons, { merge: false }>();
    if (error) fail("the course", error);
    return data;
  },
);

export async function isEnrolled(
  userId: string,
  courseId: string,
): Promise<boolean> {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("enrollments")
    .select("*", { count: "exact", head: true })
    .eq("student_id", userId)
    .eq("course_id", courseId);
  if (error) fail("the enrollment", error);
  return (count ?? 0) > 0;
}
