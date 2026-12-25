import Link from "next/link";
import { LessonVideo } from "@/components/courses/LessonVideo";
import { EmptyState } from "@/components/ui/EmptyState";
import { buttonClass, cardClass } from "@/components/ui/styles";
import type { CourseWithLessons, Lesson } from "@/lib/courses/types";

function lessonSummary({ duration, videoUrl, pdfUrl }: Lesson): string {
  const content = [videoUrl && "Video", pdfUrl && "PDF Notes"].filter(Boolean);
  return [duration, content.join(" + ")].filter(Boolean).join(" · ");
}

interface LessonPlayerProps {
  course: CourseWithLessons;
  /** Falls back to the first lesson when it is missing or unknown. */
  lessonId?: string;
}

export function LessonPlayer({ course, lessonId }: LessonPlayerProps) {
  const { lessons } = course;
  const lesson = lessons.find(({ id }) => id === lessonId) ?? lessons[0];

  if (!lesson) {
    return (
      <div className={cardClass}>
        <h1 className="border-b border-slate-200 p-5 text-xl font-bold [overflow-wrap:anywhere] text-slate-900 sm:px-7">
          {course.title}
        </h1>
        <EmptyState title="No lessons yet">
          Lessons appear here as soon as they are added to this course.
        </EmptyState>
      </div>
    );
  }

  return (
    // On small screens the video comes first and the lesson list last.
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-8">
      <div className="min-w-0 space-y-6 lg:order-last">
        <LessonVideo lesson={lesson} />
        <section className={`${cardClass} p-5 sm:p-7`}>
          <p className="text-sm font-medium text-accent-strong">
            Lesson {lessons.indexOf(lesson) + 1} of {lessons.length}
          </p>
          <h1 className="mt-1 text-2xl font-bold [overflow-wrap:anywhere] text-slate-900">
            {lesson.title}
          </h1>
          {lesson.description && (
            <p className="mt-3 leading-7 [overflow-wrap:anywhere] whitespace-pre-line text-slate-600">
              {lesson.description}
            </p>
          )}
          {lesson.pdfUrl && (
            <a
              href={lesson.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-5 ${buttonClass.teal}`}
            >
              Open PDF Notes
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          )}
        </section>
      </div>

      <nav
        aria-labelledby="course-content"
        className={`${cardClass} min-w-0 overflow-hidden lg:sticky lg:top-6 lg:flex lg:max-h-[calc(100dvh-3rem)] lg:flex-col`}
      >
        <div className="border-b border-slate-200 bg-slate-50 p-5 sm:px-6">
          <p className="text-xs font-semibold tracking-wider text-accent-strong uppercase">
            Course content
          </p>
          <h2
            id="course-content"
            className="mt-1 text-lg font-bold [overflow-wrap:anywhere] text-slate-900"
          >
            {course.title}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {lessons.length} {lessons.length === 1 ? "lesson" : "lessons"}
          </p>
        </div>
        <ol className="divide-y divide-slate-200 lg:min-h-0 lg:overflow-y-auto">
          {lessons.map((item, index) => {
            const current = item === lesson;
            return (
              <li key={item.id}>
                <Link
                  href={`/courses/${course.id}?lesson=${item.id}`}
                  aria-current={current ? "page" : undefined}
                  className={`flex gap-3.5 border-l-4 p-4 focus-visible:-outline-offset-2 sm:px-5 ${
                    current
                      ? "border-accent bg-accent-soft/60"
                      : "border-transparent hover:bg-slate-50"
                  }`}
                >
                  <span
                    className={`flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                      current
                        ? "bg-accent text-white"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {index + 1}
                  </span>
                  <span className="min-w-0">
                    <span
                      className={`block font-medium [overflow-wrap:anywhere] ${current ? "text-accent-strong" : "text-slate-900"}`}
                    >
                      {item.title}
                    </span>
                    <span className="mt-0.5 block text-sm text-slate-500">
                      {lessonSummary(item)}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
