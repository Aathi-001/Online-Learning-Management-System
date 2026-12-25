export interface Track {
  id: string;
  name: string;
}

export type CourseStatus = "draft" | "published";

export interface Lesson {
  id: string;
  title: string;
  description: string;
  videoUrl: string | null;
  pdfUrl: string | null;
  /** A length such as "12:30" or "1:05:00". */
  duration: string | null;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  track: string;
  thumbnailUrl: string | null;
  status: CourseStatus;
}

/** A quiz question as students get it: without the answer. */
export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
}

/** A quiz question with its answer. Only for admins. */
export interface AdminQuizQuestion extends QuizQuestion {
  lessonId: string;
  /** Counts from 0. */
  correctIndex: number;
  explanation: string;
}

export interface QuizResult {
  score: number;
  total: number;
  passed: boolean;
  /** Which questions were right. Never holds the right answers. */
  answers: { id: string; correct: boolean }[];
}

/** How far a student is in one course. */
export interface CourseProgress {
  lessonCount: number;
  completedCount: number;
  /** The average of the best attempt at each quiz, in percent. */
  quizScore: number | null;
}

/** The progress of a student in one course. */
export interface StudentCourse extends CourseProgress {
  courseId: string;
  courseTitle: string;
}

/** A course on the student page. */
export interface StudentCourseDetail extends StudentCourse {
  /** The track of the course. */
  track: string;
}

/** A student with every course they are enrolled in, as admins see them. */
export interface Student<Item extends StudentCourse = StudentCourse> {
  id: string;
  name: string;
  email: string;
  track: string | null;
  courses: Item[];
}

/**
 * - `open`: the student can take it now.
 * - `locked`: an earlier lesson must be completed first.
 */
export type LessonState = "completed" | "open" | "locked";

export interface LessonStatus {
  state: LessonState;
  hasQuiz: boolean;
  /** The best attempt, in percent. */
  bestScore: number | null;
}

export interface CourseWithLessons extends Course {
  /** In the order students take them. */
  lessons: Lesson[];
}

/** A row of the admin course table. */
export interface AdminCourse extends Course {
  updatedAt: string;
  lessonCount: number;
  enrolledCount: number;
}

/** A card in the student catalog. */
export interface CatalogCourse extends Course {
  lessonCount: number;
  hasVideos: boolean;
  hasPdfs: boolean;
  /** Null when the student isn't enrolled. */
  progress: CourseProgress | null;
}

export interface AdminStats {
  students: number;
  /** Tracks that have at least one student. */
  activeTracks: number;
  /** In percent. Null when there is nothing to average. */
  progress: number | null;
  quizScore: number | null;
  published: number;
  drafts: number;
}

/** What a form sends: every value is text, as the user typed it. */
export type CourseInput = Record<
  "title" | "description" | "track" | "thumbnailUrl" | "status",
  string
>;
export type LessonInput = Record<
  "title" | "description" | "videoUrl" | "pdfUrl" | "duration",
  string
>;
export type QuizInput = Record<
  | "question"
  | "option0"
  | "option1"
  | "option2"
  | "option3"
  | "correctIndex"
  | "explanation",
  string
>;

export interface FailedAction<Field extends string = never> {
  ok: false;
  /** A problem with the whole request. */
  error?: string;
  fieldErrors?: Partial<Record<Field, string>>;
}

export type ActionResult<Field extends string = never> =
  | { ok: true }
  | FailedAction<Field>;
