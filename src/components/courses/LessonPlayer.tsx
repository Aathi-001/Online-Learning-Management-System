import Link from "next/link";
import { CompleteLesson } from "@/components/courses/CompleteLesson";
import { LessonVideo } from "@/components/courses/LessonVideo";
import { PdfNotes } from "@/components/courses/PdfNotes";
import { QuizCard } from "@/components/courses/QuizCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { buttonClass, cardClass } from "@/components/ui/styles";
import { PASS_MARK } from "@/lib/courses/progress";
import type {
  CourseWithLessons,
  Lesson,
  LessonStatus,
  QuizQuestion,
} from "@/lib/courses/types";

function lessonSummary({ duration, videoUrl, pdfUrl }: Lesson): string {
  const content = [videoUrl && "Video", pdfUrl && "PDF Notes"].filter(Boolean);
  return [duration, content.join(" + ")].filter(Boolean).join(" · ");
}

/** The line under a lesson's title in the lesson list. */
function describeStatus(statuses: LessonStatus[], index: number): string {
  const { state, hasQuiz, bestScore } = statuses[index];
  if (state === "completed") {
    return hasQuiz && bestScore !== null && bestScore >= PASS_MARK
      ? `Completed · Quiz passed (${bestScore}%)`
      : "Completed";
  }
  if (state === "open") {
    const task = hasQuiz ? "Take quiz" : "Mark complete";
    // The next lesson can be open already, when this one was added later.
    return statuses[index + 1]?.state === "locked"
      ? `In Progress · ${task} to unlock #${index + 2}`
      : `In Progress · ${task} to finish`;
  }
  // The first lesson that isn't completed is what the student has to do now.
  const blocking = statuses.findIndex((status) => status.state === "open");
  return `Locked · Complete lesson ${blocking + 1}${statuses[blocking]?.hasQuiz ? " quiz" : ""}`;
}

function StateIcon({
  status,
  number,
  current,
}: {
  status: LessonStatus;
  number: number;
  current: boolean;
}) {
  const className =
    status.state === "completed"
      ? "bg-teal-brand text-white"
      : status.state === "locked"
        ? "bg-slate-100 text-slate-500"
        : current
          ? "bg-accent text-white"
          : "bg-accent-soft text-accent-strong";
  return (
    <span
      aria-hidden="true"
      className={`flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${className}`}
    >
      {status.state === "open" ? (
        number
      ) : (
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth={status.state === "completed" ? 2 : 1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4"
        >
          {status.state === "completed" ? (
            <path d="m3.500 8.500 3 3 6-7" />
          ) : (
            <path d="M5 7V5a3 3 0 0 1 6 0v2M4 7h8v6H4z" />
          )}
        </svg>
      )}
    </span>
  );
}

interface LessonPlayerProps {
  course: CourseWithLessons;
  /** One for each lesson, in the same order. */
  statuses: LessonStatus[];
  /** The lesson that is shown. */
  index: number;
  /** The questions of that lesson. */
  quiz: QuizQuestion[];
  /** Admins see everything, but have no progress of their own. */
  isPreview: boolean;
}

export function LessonPlayer({
  course,
  statuses,
  index,
  quiz,
  isPreview,
}: LessonPlayerProps) {
  const { lessons } = course;
  const lesson = lessons.at(index);

  if (!lesson) {
    return (
      <div className={cardClass}>
        <h1 className="border-b border-slate-200 p-5 text-xl font-bold capitalize [overflow-wrap:anywhere] text-slate-900 sm:px-7">
          {course.title}
        </h1>
        <EmptyState title="No lessons yet">
          Lessons appear here as soon as they are added to this course.
        </EmptyState>
      </div>
    );
  }

  const lessonHref = (id: string) => `/courses/${course.id}?lesson=${id}`;
  const completed = statuses[index].state === "completed";
  const next = lessons.at(index + 1);
  const nextLink = !completed ? null : next ? (
    <Link href={lessonHref(next.id)} className={buttonClass.blue}>
      Next Lesson <span aria-hidden="true">→</span>
    </Link>
  ) : (
    <Link href="/courses" className={buttonClass.blue}>
      Back to Courses
    </Link>
  );

  return (
    // On small screens the lesson comes first and the lesson list last.
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-8">
      <div className="min-w-0 space-y-6 lg:order-last">
        {/* Only what the admin added to this lesson. */}
        {lesson.videoUrl && (
          <LessonVideo
            // Siblings need different keys, or the old video stays on the page.
            key={`video-${lesson.id}`}
            url={lesson.videoUrl}
            title={lesson.title}
          />
        )}
        <section className={`${cardClass} p-5 sm:p-7`}>
          <p className="text-sm font-medium text-accent-strong">
            {[`Lesson ${index + 1} of ${lessons.length}`, lessonSummary(lesson)]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <h1 className="mt-1 text-xl font-bold [overflow-wrap:anywhere] text-slate-900 sm:text-2xl">
            {lesson.title}
          </h1>
          {lesson.description && (
            <p className="mt-3 leading-7 [overflow-wrap:anywhere] whitespace-pre-line text-slate-600">
              {lesson.description}
            </p>
          )}
        </section>
        {lesson.pdfUrl && <PdfNotes url={lesson.pdfUrl} />}
        {quiz.length > 0 ? (
          <QuizCard
            key={lesson.id}
            lessonId={lesson.id}
            questions={quiz}
            completed={completed}
            bestScore={statuses[index].bestScore}
            isPreview={isPreview}
            nextLink={nextLink}
          />
        ) : (
          <CompleteLesson
            key={lesson.id}
            lessonId={lesson.id}
            completed={completed}
            isLast={!next}
            isPreview={isPreview}
            nextLink={nextLink}
          />
        )}
      </div>

      <nav
        aria-labelledby="course-content"
        className={`${cardClass} min-w-0 overflow-hidden lg:sticky lg:top-24 lg:flex lg:max-h-[calc(100dvh-7.5rem)] lg:flex-col`}
      >
        <div className="border-b border-slate-200 bg-slate-50 p-5 sm:px-6">
          <p className="text-xs font-semibold tracking-wider text-accent-strong uppercase">
            Course content
          </p>
          <h2
            id="course-content"
            className="mt-1 text-lg font-bold capitalize [overflow-wrap:anywhere] text-slate-900"
          >
            {course.title}
          </h2>
        </div>
        <ol className="divide-y divide-slate-200 lg:min-h-0 lg:overflow-y-auto">
          {lessons.map((item, itemIndex) => {
            const current = item === lesson;
            const status = statuses[itemIndex];
            const locked = status.state === "locked";
            const content = (
              <>
                <StateIcon
                  status={status}
                  number={itemIndex + 1}
                  current={current}
                />
                <span className="min-w-0">
                  <span
                    className={`block font-medium [overflow-wrap:anywhere] ${
                      locked
                        ? "text-slate-500"
                        : current
                          ? "text-accent-strong"
                          : "text-slate-900"
                    }`}
                  >
                    {itemIndex + 1}. {item.title}
                  </span>
                  <span
                    className={`mt-0.5 block text-sm ${status.state === "completed" ? "text-teal-brand-strong" : "text-slate-500"}`}
                  >
                    {isPreview
                      ? lessonSummary(item)
                      : describeStatus(statuses, itemIndex)}
                  </span>
                </span>
              </>
            );
            const className =
              "flex gap-3.5 border-l-4 p-4 focus-visible:-outline-offset-2 sm:px-5";
            return (
              <li key={item.id}>
                {locked ? (
                  <div className={`${className} border-transparent`}>
                    {content}
                  </div>
                ) : (
                  <Link
                    href={lessonHref(item.id)}
                    aria-current={current ? "page" : undefined}
                    className={`${className} ${
                      current
                        ? "border-accent bg-accent-soft/60"
                        : "border-transparent hover:bg-slate-50"
                    }`}
                  >
                    {content}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
