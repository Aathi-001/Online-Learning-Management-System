"use server";

import type { PostgrestError } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { getAccount } from "@/lib/auth/account";
import type {
  ActionResult,
  CourseInput,
  CourseStatus,
  FailedAction,
  LessonInput,
  QuizInput,
  QuizResult,
} from "@/lib/courses/types";
import {
  checkCourse,
  checkLesson,
  checkQuizQuestion,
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

/** For a function that isn't in the database yet (PGRST202). */
function missingMigration(error: PostgrestError, file: string): Failure {
  return failure(
    error,
    `The database isn't ready for this yet. Run supabase/migrations/${file} in the Supabase SQL Editor, then try again.`,
  );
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

/**
 * Adds a lesson with its first quiz question at the end of the course. Both are
 * saved or neither is, so that every new lesson has a quiz.
 */
export async function createLesson(
  courseId: string,
  lesson: LessonInput,
  question: QuizInput,
): Promise<{ ok: true; id: string } | FailedAction<keyof QuizInput>> {
  const auth = await authorize("admin");
  if (auth.error !== undefined) return { ok: false, error: auth.error };
  if (!isUuid(courseId)) return { ok: false, error: GONE };

  const checkedLesson = checkLesson(lesson);
  if (checkedLesson.fieldErrors) {
    return { ok: false, error: "Go back and check the lesson details." };
  }
  const checkedQuestion = checkQuizQuestion(question);
  if (checkedQuestion.fieldErrors) {
    return { ok: false, fieldErrors: checkedQuestion.fieldErrors };
  }

  const { data, error } = await auth.supabase.rpc("create_lesson_with_quiz", {
    p_course_id: courseId,
    p_lesson: checkedLesson.row,
    p_question: checkedQuestion.row,
  });
  if (error?.code === "PGRST202") {
    return missingMigration(error, "0007_create_lesson_with_quiz.sql");
  }
  // 23503: the course was deleted in the meantime.
  if (error) return failure(error, error.code === "23503" ? GONE : undefined);
  saved();
  return { ok: true, id: data as string };
}

/** Changes an existing lesson. New ones are saved by createLesson. */
export async function updateLesson(
  courseId: string,
  id: string,
  input: LessonInput,
): Promise<ActionResult<keyof LessonInput>> {
  const auth = await authorize("admin");
  if (auth.error !== undefined) return { ok: false, error: auth.error };
  if (!isUuid(courseId) || !isUuid(id)) return { ok: false, error: GONE };

  const { row, fieldErrors } = checkLesson(input);
  if (fieldErrors) return { ok: false, fieldErrors };

  const { data, error } = await auth.supabase
    .from("lessons")
    .update(row)
    .eq("id", id)
    .eq("course_id", courseId)
    .select("id");
  if (error) return failure(error);
  return data.length > 0 ? saved() : { ok: false, error: GONE };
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

/** Adds a question at the end of the lesson's quiz, or updates this one. */
export async function saveQuizQuestion(
  lessonId: string,
  id: string | null,
  input: QuizInput,
): Promise<ActionResult<keyof QuizInput>> {
  const auth = await authorize("admin");
  if (auth.error !== undefined) return { ok: false, error: auth.error };
  if (!isUuid(lessonId) || (id !== null && !isUuid(id))) {
    return { ok: false, error: GONE };
  }

  const { row, fieldErrors } = checkQuizQuestion(input);
  if (fieldErrors) return { ok: false, fieldErrors };

  const table = auth.supabase.from("quizzes");
  if (id) {
    const { data, error } = await table
      .update(row)
      .eq("id", id)
      .eq("lesson_id", lessonId)
      .select("id");
    if (error) return failure(error);
    return data.length > 0 ? saved() : { ok: false, error: GONE };
  }

  const last = await table
    .select("order_index")
    .eq("lesson_id", lessonId)
    .order("order_index", { ascending: false })
    .limit(1);
  if (last.error) return failure(last.error);

  const { error } = await auth.supabase.from("quizzes").insert({
    ...row,
    lesson_id: lessonId,
    order_index: (last.data[0]?.order_index ?? 0) + 1,
  });
  // 23503: the lesson was deleted in the meantime.
  if (error) return failure(error, error.code === "23503" ? GONE : undefined);
  return saved();
}

/** Keeps the last question, so that a lesson with a quiz never loses it. */
export async function deleteQuizQuestion(id: string): Promise<ActionResult> {
  const auth = await authorize("admin");
  if (auth.error !== undefined) return { ok: false, error: auth.error };
  if (!isUuid(id)) return { ok: false, error: GONE };

  const question = await auth.supabase
    .from("quizzes")
    .select("lesson_id")
    .eq("id", id)
    .maybeSingle<{ lesson_id: string }>();
  if (question.error) return failure(question.error);
  // Already deleted, for example in another tab.
  if (!question.data) return saved();

  const others = await auth.supabase
    .from("quizzes")
    .select("id")
    .eq("lesson_id", question.data.lesson_id)
    .neq("id", id)
    .limit(1);
  if (others.error) return failure(others.error);
  if (others.data.length === 0) {
    return {
      ok: false,
      error: "A quiz needs at least one question. Add another one first.",
    };
  }

  const { error } = await auth.supabase.from("quizzes").delete().eq("id", id);
  return error ? failure(error) : saved();
}

/** Marks a lesson without a quiz as completed. */
export async function completeLesson(lessonId: string): Promise<ActionResult> {
  const auth = await authorize("student");
  if (auth.error !== undefined) return { ok: false, error: auth.error };
  if (!isUuid(lessonId)) return { ok: false, error: GONE };

  const { error } = await auth.supabase.rpc("complete_lesson", {
    p_lesson_id: lessonId,
  });
  // The database writes the text of P0001 errors for students.
  if (error) {
    return failure(error, error.code === "P0001" ? error.message : undefined);
  }
  return saved();
}

/** What submit_quiz returns, before and after 0008_hide_quiz_answers.sql. */
interface GradedQuiz extends Omit<QuizResult, "answers"> {
  answers: { id: string; correct?: boolean; correctIndex?: number }[];
}

/**
 * Grades a quiz. `answers` maps each question id to the chosen option. The
 * database compares them with the right answers and saves the result. Students
 * only hear which questions were right, never the right answers.
 */
export async function submitQuiz(
  lessonId: string,
  answers: Record<string, number>,
): Promise<{ ok: true; result: QuizResult } | FailedAction> {
  const auth = await authorize("student");
  if (auth.error !== undefined) return { ok: false, error: auth.error };
  if (!isUuid(lessonId) || typeof answers !== "object" || answers === null) {
    return { ok: false, error: GONE };
  }

  const { data, error } = await auth.supabase.rpc("submit_quiz", {
    p_lesson_id: lessonId,
    p_answers: answers,
  });
  if (error) {
    return failure(error, error.code === "P0001" ? error.message : undefined);
  }
  saved();
  const { score, total, passed, answers: graded } = data as GradedQuiz;
  return {
    ok: true,
    result: {
      score,
      total,
      passed,
      answers: graded.map(({ id, correct, correctIndex }) => ({
        id,
        correct: correct ?? correctIndex === answers[id],
      })),
    },
  };
}

/** Enrolls the signed-in student. */
export async function enroll(courseId: string): Promise<ActionResult> {
  const auth = await authorize("student");
  if (auth.error !== undefined) return { ok: false, error: auth.error };
  if (!isUuid(courseId)) return { ok: false, error: GONE };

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
  return saved();
}
