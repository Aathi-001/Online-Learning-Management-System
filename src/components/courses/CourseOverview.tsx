import { EnrollButton } from "@/components/courses/EnrollButton";
import { cardClass } from "@/components/ui/styles";
import type { CourseWithLessons } from "@/lib/courses/types";

/** What a student sees before enrolling: the lesson titles, without the links. */
export function CourseOverview({ course }: { course: CourseWithLessons }) {
  return (
    <div className={`${cardClass} mx-auto mt-4 max-w-3xl p-5 sm:p-8`}>
      <p className="text-sm font-medium [overflow-wrap:anywhere] text-accent-strong">
        {course.track}
      </p>
      <h1 className="mt-1 text-xl font-bold tracking-tight capitalize [overflow-wrap:anywhere] text-slate-900 sm:text-2xl">
        {course.title}
      </h1>
      {course.description && (
        <p className="mt-3 leading-7 [overflow-wrap:anywhere] whitespace-pre-line text-slate-600">
          {course.description}
        </p>
      )}
      <div className="my-6">
        <EnrollButton courseId={course.id} courseTitle={course.title} />
      </div>
      <h2 className="font-semibold text-slate-900">
        Lessons ({course.lessons.length})
      </h2>
      {course.lessons.length === 0 ? (
        <p className="mt-2 text-sm text-slate-500">
          Lessons will be added to this course soon.
        </p>
      ) : (
        <ol className="mt-3 divide-y divide-slate-200 border-y border-slate-200">
          {course.lessons.map((lesson, index) => (
            <li key={lesson.id} className="flex gap-3 py-3 text-sm">
              <span className="w-6 shrink-0 text-slate-500">{index + 1}</span>
              <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                {lesson.title}
              </span>
              <span className="text-slate-500">{lesson.duration}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
