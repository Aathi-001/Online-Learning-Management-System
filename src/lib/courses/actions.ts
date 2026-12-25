"use server";

import type { PostgrestError } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAccount } from "@/lib/auth/account";
import type {
  ActionResult,
  CourseInput,
  CourseStatus,
  LessonInput,
} from "@/lib/courses/types";
import {
  checkCourse,
  checkLesson,
  checkTrackName,
  isUuid,
} from "@/lib/courses/validation";
import { createClient } from "@/lib/supabase/server";
import type { UserRole } from "@/types/lms";

type Failure = { ok: false; error: string };

const GENERIC_ERROR = "Something went wrong. Please try again.";
const GONE = "This item no longer exists. Reload the page.";

/**
 * Anyone can call a server action directly, so each one checks the role itself.
 * Row level security in the database is the second check.
 */
async function authorize(role: UserRole) {
  const account = await getAccount();
  if (account.status !== "ready") {
    return { error: "Your session has ended. Sign in again." };
  }
  if (account.profile.role !== role) {
    return { error: "Your account can't do this." };
  }
  return { userId: account.id, supabase: await createClient() };
}

function failure(
  error: Pick<PostgrestError, "code" | "message">,
  message = GENERIC_ERROR,
): Failure {
  console.error("Course database error:", error.code, error.message);
  return { ok: false, error: message };
}

/** Makes every page load fresh data the next time it is shown. */
function saved(): { ok: true } {
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Creates a course, or updates the one with this id. */
export async function saveCourse(
  id: string | null,
  input: CourseInput,
): Promise<ActionResult<keyof CourseInput>> {
  const auth = await authorize("admin");
  if (auth.error !== undefined) return { ok: false, error: auth.error };
  if (id !== null && !isUuid(id)) return { ok: false, error: GONE };

  const { row, fieldErrors } = checkCourse(input);
  if (fieldErrors) return { ok: false, fieldErrors };

  const table = auth.supabase.from("courses");
  const { data, error } = await (
    id ? table.update(row).eq("id", id) : table.insert(row)
  ).select("id");
  // 23503: the track was deleted in the meantime.
  if (error?.code === "23503") {
    revalidatePath("/", "layout");
    return {
      ok: false,
      fieldErrors: { track: "This track no longer exists. Choose another." },
    };
  }
  if (error) return failure(error);
  return data.length > 0 ? saved() : { ok: false, error: GONE };
}

export async function setCourseStatus(
  id: string,
  status: CourseStatus,
): Promise<ActionResult> {
  const auth = await authorize("admin");
  if (auth.error !== undefined) return { ok: false, error: auth.error };
  if (!isUuid(id)) return { ok: false, error: GONE };

  const { data, error } = await auth.supabase
    .from("courses")
    .update({ status: status === "published" ? "published" : "draft" })
    .eq("id", id)
    .select("id");
  if (error) return failure(error);
  return data.length > 0 ? saved() : { ok: false, error: GONE };
}

/** Also deletes the course's lessons and enrollments. */
export async function deleteCourse(id: string): Promise<ActionResult> {
  const auth = await authorize("admin");
  if (auth.error !== undefined) return { ok: false, error: auth.error };
  if (!isUuid(id)) return { ok: false, error: GONE };

  const { error } = await auth.supabase.from("courses").delete().eq("id", id);
  return error ? failure(error) : saved();
}

export async function addTrack(value: string): Promise<ActionResult> {
  const auth = await authorize("admin");
  if (auth.error !== undefined) return { ok: false, error: auth.error };

  const { name, error: nameError } = checkTrackName(value);
  if (nameError) return { ok: false, error: nameError };

  const { error } = await auth.supabase.from("tracks").insert({ name });
  if (error?.code === "23505") {
    return { ok: false, error: "This track already exists." };
  }
  return error ? failure(error) : saved();
}

/** Only works while no course uses the track. */
export async function deleteTrack(id: string): Promise<ActionResult> {
  const auth = await authorize("admin");
  if (auth.error !== undefined) return { ok: false, error: auth.error };
  if (!isUuid(id)) return { ok: false, error: GONE };

  const { error } = await auth.supabase.from("tracks").delete().eq("id", id);
  // Refused by the link from courses to tracks.
  if (error?.code === "23503" || error?.code === "23001") {
    revalidatePath("/", "layout");
    return { ok: false, error: "A course uses this track." };
  }
  return error ? failure(error) : saved();
}

/** Adds a lesson at the end of the course, or updates the one with this id. */
export async function saveLesson(
  courseId: string,
  id: string | null,
  input: LessonInput,
): Promise<ActionResult<keyof LessonInput>> {
  const auth = await authorize("admin");
  if (auth.error !== undefined) return { ok: false, error: auth.error };
  if (!isUuid(courseId) || (id !== null && !isUuid(id))) {
    return { ok: false, error: GONE };
  }

  const { row, fieldErrors } = checkLesson(input);
  if (fieldErrors) return { ok: false, fieldErrors };

  const table = auth.supabase.from("lessons");
  if (id) {
    const { data, error } = await table
      .update(row)
      .eq("id", id)
      .eq("course_id", courseId)
      .select("id");
    if (error) return failure(error);
    return data.length > 0 ? saved() : { ok: false, error: GONE };
  }

  const last = await table
    .select("order_index")
    .eq("course_id", courseId)
    .order("order_index", { ascending: false })
    .limit(1);
  if (last.error) return failure(last.error);

  const { error } = await auth.supabase.from("lessons").insert({
    ...row,
    course_id: courseId,
    order_index: (last.data[0]?.order_index ?? 0) + 1,
  });
  // 23503: the course was deleted in the meantime.
  if (error) return failure(error, error.code === "23503" ? GONE : undefined);
  return saved();
}

export async function deleteLesson(id: string): Promise<ActionResult> {
  const auth = await authorize("admin");
  if (auth.error !== undefined) return { ok: false, error: auth.error };
  if (!isUuid(id)) return { ok: false, error: GONE };

  const { error } = await auth.supabase.from("lessons").delete().eq("id", id);
  return error ? failure(error) : saved();
}

/** `lessonIds` holds every lesson of the course, in the new order. */
export async function reorderLessons(
  courseId: string,
  lessonIds: string[],
): Promise<ActionResult> {
  const auth = await authorize("admin");
  if (auth.error !== undefined) return { ok: false, error: auth.error };
  if (
    !isUuid(courseId) ||
    !Array.isArray(lessonIds) ||
    !lessonIds.every(isUuid)
  ) {
    return { ok: false, error: GONE };
  }

  const { error } = await auth.supabase.rpc("reorder_lessons", {
    p_course_id: courseId,
    p_lesson_ids: lessonIds,
  });
  if (error?.code === "P0001") {
    return failure(error, "The lesson list has changed. Reload the page.");
  }
  return error ? failure(error) : saved();
}

/** Enrolls the signed-in student, then opens the course. */
export async function enroll(
  courseId: string,
): Promise<{ error?: string }> {
  const auth = await authorize("student");
  if (auth.error !== undefined) return { error: auth.error };
  if (!isUuid(courseId)) return { error: GONE };

  const { error } = await auth.supabase
    .from("enrollments")
    .insert({ student_id: auth.userId, course_id: courseId });
  // 23505: already enrolled, for example in another tab.
  if (error && error.code !== "23505") {
    // 42501: refused by the enrollment policy.
    return failure(
      error,
      error.code === "42501"
        ? "This course is not open for enrollment."
        : undefined,
    );
  }
  revalidatePath("/", "layout");
  redirect(`/courses/${courseId}`);
}
