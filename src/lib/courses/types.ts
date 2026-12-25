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

export interface CourseWithLessons extends Course {
  /** In the order students take them. */
  lessons: Lesson[];
}

/** A row of the admin course table. */
export interface AdminCourse extends Course {
  updatedAt: string;
  lessonCount: number;
}

/** A card in the student catalog. */
export interface CatalogCourse extends Course {
  lessonCount: number;
  hasVideos: boolean;
  hasPdfs: boolean;
  enrolled: boolean;
}

export interface AdminStats {
  published: number;
  drafts: number;
  lessons: number;
  enrollments: number;
  students: number;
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

export type ActionResult<Field extends string = never> =
  | { ok: true }
  | {
      ok: false;
      /** A problem with the whole request. */
      error?: string;
      fieldErrors?: Partial<Record<Field, string>>;
    };
