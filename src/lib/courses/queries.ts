import "server-only";

import type { PostgrestError } from "@supabase/supabase-js";
import { cache } from "react";
import type {
  AdminCourse,
  AdminQuizQuestion,
  CatalogCourse,
  Course,
  CourseProgress,
  CourseWithLessons,
  Lesson,
  LessonStatus,
  QuizQuestion,
  Student,
  StudentCourse,
  StudentCourseDetail,
  Track,
} from "@/lib/courses/types";
import { isUuid } from "@/lib/courses/validation";
import { createClient } from "@/lib/supabase/server";

// Every query runs as the signed-in user, so row level security applies.

const COURSE_COLUMNS =
  "id, title, description, track, thumbnailUrl:thumbnail_url, status";

/** The codes for a table, column or function that does not exist. */
const MISSING_CODES = [
  "PGRST200",
  "PGRST202",
  "PGRST205",
  "42P01",
  "42703",
  "42883",
];

function fail(what: string, error: PostgrestError): never {
  const hint = MISSING_CODES.includes(error.code)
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

/**
 * Loads every row of a query. Supabase returns at most 1,000 at a time, and
 * says nothing about the rest. `loadPage` must sort the rows and count them.
 */
async function loadAll<Row>(
  what: string,
  loadPage: (
    from: number,
    to: number,
  ) => PromiseLike<{
    data: Row[] | null;
    count: number | null;
    error: PostgrestError | null;
  }>,
): Promise<Row[]> {
  const rows: Row[] = [];
  for (;;) {
    const page = await loadPage(rows.length, rows.length + 999);
    if (page.error) fail(what, page.error);
    const data = page.data ?? [];
    rows.push(...data);
    if (data.length === 0 || rows.length >= (page.count ?? 0)) return rows;
  }
}

/** Latest change first. */
export async function getAdminCourses(): Promise<AdminCourse[]> {
  const supabase = await createClient();
  const courses = await loadAll("the courses", (from, to) =>
    supabase
      .from("courses")
      .select(
        `${COURSE_COLUMNS}, updatedAt:updated_at, lessons(count), enrollments(count)`,
        { count: "exact" },
      )
      .order("updated_at", { ascending: false })
      .order("id")
      .range(from, to)
      .overrideTypes<
        (Course & {
          updatedAt: string;
          lessons: { count: number }[];
          enrollments: { count: number }[];
        })[],
        { merge: false }
      >(),
  );
  return courses.map(({ lessons, enrollments, ...course }) => ({
    ...course,
    lessonCount: lessons[0]?.count ?? 0,
    enrolledCount: enrollments[0]?.count ?? 0,
  }));
}

/**
 * Published courses, plus the unpublished ones that this user is still enrolled
 * in. Admins can read drafts too, so those are left out here.
 */
export async function getCatalog(userId: string): Promise<CatalogCourse[]> {
  const supabase = await createClient();
  const [courses, progress] = await Promise.all([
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
      .from("enrollment_progress")
      .select(
        "courseId:course_id, lessonCount:lesson_count, completedCount:completed_count, quizScore:quiz_score",
      )
      .eq("student_id", userId)
      .overrideTypes<
        (CourseProgress & { courseId: string })[],
        { merge: false }
      >(),
  ]);
  if (courses.error) fail("the courses", courses.error);
  if (progress.error) fail("your progress", progress.error);

  const progressByCourse = new Map(
    progress.data.map((row) => [row.courseId, row]),
  );
  return courses.data
    .map(({ lessons, ...course }) => ({
      ...course,
      lessonCount: lessons.length,
      hasVideos: lessons.some((lesson) => lesson.video_url),
      hasPdfs: lessons.some((lesson) => lesson.pdf_url),
      progress: progressByCourse.get(course.id) ?? null,
    }))
    .filter((course) => course.status === "published" || course.progress);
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

/**
 * The track that the student chose at registration, if it still exists. Students
 * can only open the courses of this track.
 */
export async function getRegisteredTrack(
  userId: string,
): Promise<string | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("track")
    .eq("id", userId)
    .maybeSingle<{ track: string | null }>();
  if (error) fail("your track", error);
  return data?.track ?? null;
}

/**
 * Every registered student by name, also those without a course. The progress
 * comes from enrollments, lesson_progress and quiz_attempts, added up in the
 * database. Only for admins: others get at most themselves.
 */
export async function getStudents(): Promise<Student[]> {
  const supabase = await createClient();
  const [profiles, progress] = await Promise.all([
    loadAll("the students", (from, to) =>
      supabase
        .from("profiles")
        .select("id, name:full_name, email, track", { count: "exact" })
        .eq("role", "student")
        .order("id")
        .range(from, to)
        .overrideTypes<
          (Omit<Student, "email" | "courses"> & { email: string | null })[],
          { merge: false }
        >(),
    ),
    supabase.rpc("get_student_progress"),
  ]);
  if (progress.error) fail("the student progress", progress.error);

  const coursesByStudent = new Map<string, StudentCourse[]>();
  for (const row of progress.data as (StudentCourse & { studentId: string })[]) {
    const { studentId, courseId, courseTitle } = row;
    const { lessonCount, completedCount, quizScore } = row;
    const courses = coursesByStudent.get(studentId) ?? [];
    courses.push({
      courseId,
      courseTitle,
      lessonCount,
      completedCount,
      quizScore,
    });
    coursesByStudent.set(studentId, courses);
  }

  return profiles
    .map((profile) => ({
      ...profile,
      email: profile.email ?? "",
      courses: coursesByStudent.get(profile.id) ?? [],
    }))
    .sort((a, b) =>
      (a.name || a.email).localeCompare(b.name || b.email, "en"),
    );
}

/** One student with their courses, oldest enrollment first. Null if unknown. */
export async function getStudent(
  id: string,
): Promise<Student<StudentCourseDetail> | null> {
  if (!isUuid(id)) return null;
  const supabase = await createClient();
  const [profile, progress] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, name:full_name, email, track")
      .eq("id", id)
      .eq("role", "student")
      .maybeSingle<Omit<Student, "email" | "courses"> & { email: string | null }>(),
    supabase
      .from("enrollment_progress")
      .select(
        "courseId:course_id, lessonCount:lesson_count, completedCount:completed_count, quizScore:quiz_score",
      )
      .eq("student_id", id)
      .order("enrolled_at")
      .overrideTypes<
        (CourseProgress & { courseId: string })[],
        { merge: false }
      >(),
  ]);
  if (profile.error) fail("the student", profile.error);
  if (progress.error) fail("the student progress", progress.error);
  if (!profile.data) return null;

  const { data, error } = await supabase
    .from("courses")
    .select("id, title, track")
    .in(
      "id",
      progress.data.map(({ courseId }) => courseId),
    )
    .overrideTypes<Pick<Course, "id" | "title" | "track">[], { merge: false }>();
  if (error) fail("the student's courses", error);

  const courses = new Map(data.map((course) => [course.id, course]));
  return {
    ...profile.data,
    email: profile.data.email ?? "",
    courses: progress.data.flatMap((row) => {
      const course = courses.get(row.courseId);
      return course
        ? { ...row, courseTitle: course.title, track: course.track }
        : [];
    }),
  };
}

/** Every question of a course, with the answers. Empty for students. */
export async function getAdminQuizQuestions(
  courseId: string,
): Promise<AdminQuizQuestion[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .rpc("get_quiz_questions", { p_course_id: courseId })
    .select(
      "id, lessonId:lesson_id, question, options, correctIndex:correct_option_index, explanation",
    );
  if (error) fail("the quizzes", error);
  return data as unknown as AdminQuizQuestion[];
}

export async function getQuiz(lessonId: string): Promise<QuizQuestion[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("quizzes")
    .select("id, question, options")
    .eq("lesson_id", lessonId)
    .order("order_index")
    .order("created_at")
    .overrideTypes<QuizQuestion[], { merge: false }>();
  if (error) fail("the quiz", error);
  return data;
}

/**
 * The state of each lesson, in the same order as `lessons`. A lesson is locked
 * until every earlier one is completed. The database applies the same rule when
 * a result is saved (check_lesson_open in 0004_quizzes_progress.sql).
 */
export async function getLessonStatuses(
  userId: string,
  lessons: Lesson[],
  { unlockAll }: { unlockAll: boolean },
): Promise<LessonStatus[]> {
  if (lessons.length === 0) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("lessons")
    .select(
      // Not quizzes(count): that needs access to the hidden answer columns.
      "id, quizzes(id), lesson_progress(id), quiz_attempts(score, total)",
    )
    .in(
      "id",
      lessons.map(({ id }) => id),
    )
    // Admins can read the rows of every student.
    .eq("lesson_progress.student_id", userId)
    .eq("quiz_attempts.student_id", userId)
    .overrideTypes<
      {
        id: string;
        quizzes: { id: string }[];
        lesson_progress: { id: string }[];
        quiz_attempts: { score: number; total: number }[];
      }[],
      { merge: false }
    >();
  if (error) fail("your progress", error);

  const rows = new Map(data.map((row) => [row.id, row]));
  let earlierCompleted = true;
  return lessons.map(({ id }) => {
    const row = rows.get(id);
    const completed = (row?.lesson_progress ?? []).length > 0;
    const scores = (row?.quiz_attempts ?? []).map(({ score, total }) =>
      Math.round((score / total) * 100),
    );
    const state = completed
      ? "completed"
      : unlockAll || earlierCompleted
        ? "open"
        : "locked";
    earlierCompleted &&= completed;
    return {
      state,
      hasQuiz: (row?.quizzes ?? []).length > 0,
      bestScore: scores.length > 0 ? Math.max(...scores) : null,
    };
  });
}
