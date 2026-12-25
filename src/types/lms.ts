export type UserRole = "admin" | "student";

/** Dates are ISO 8601 strings, because LocalStorage holds JSON. */
export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  bio?: string;
  createdAt: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  /** Zero-based index into `options`. */
  correctOptionIndex: number;
  explanation?: string;
}

export interface Quiz {
  /** Percentage of correct answers needed to pass, from 0 to 100. */
  passingScore: number;
  questions: QuizQuestion[];
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  videoUrl?: string;
  pdfUrl?: string;
  /** When present, the student must pass it to complete the lesson. */
  quiz?: Quiz;
}

export type CourseLevel = "Beginner" | "Intermediate" | "Advanced";

export interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  level: CourseLevel;
  instructor: string;
  /** In the order students take them. */
  lessons: Lesson[];
  createdAt: string;
  updatedAt: string;
}

export interface Enrollment {
  id: string;
  studentId: string;
  courseId: string;
  enrolledAt: string;
}

/** One student's state on one lesson. No record means not started. */
export interface Progress {
  id: string;
  studentId: string;
  courseId: string;
  lessonId: string;
  completed: boolean;
  completedAt?: string;
  /** Best quiz score so far, as a percentage from 0 to 100. */
  bestQuizScore?: number;
  quizAttempts: number;
  updatedAt: string;
}

/** Every collection the app persists, keyed by its storage name. */
export interface LmsData {
  users: User[];
  courses: Course[];
  enrollments: Enrollment[];
  progress: Progress[];
}
