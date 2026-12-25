"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { Modal } from "@/components/ui/Modal";
import { buttonClass, controlClass } from "@/components/ui/styles";
import { runAction } from "@/components/ui/toast";
import { addTrack, deleteTrack } from "@/lib/courses/actions";
import type { ActionResult, AdminCourse, Track } from "@/lib/courses/types";
import { MAX_TRACK_LENGTH } from "@/lib/courses/validation";

interface TrackManagerProps {
  open: boolean;
  onClose: () => void;
  tracks: Track[];
  courses: AdminCourse[];
}

/** The dialog that adds and deletes learning tracks. */
export function TrackManager({
  open,
  onClose,
  tracks,
  courses,
}: TrackManagerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  function close() {
    setName("");
    setError(undefined);
    onClose();
  }

  function run(
    action: () => Promise<ActionResult>,
    successMessage: string,
    onSuccess?: () => void,
  ) {
    setError(undefined);
    startTransition(async () => {
      const result = await runAction(action, successMessage);
      if (result.ok) onSuccess?.();
      else setError(result.error);
      // A deleted track takes its focused button with it.
      inputRef.current?.focus();
    });
  }

  function add(event: FormEvent) {
    event.preventDefault();
    run(
      () => addTrack(name),
      "Track added.",
      () => setName(""),
    );
  }

  return (
    <Modal open={open} title="Manage tracks" onClose={close}>
      <p className="mt-1 text-sm leading-6 text-slate-500">
        Students choose a track when they register, and see only the courses of
        that track.
      </p>
      <form onSubmit={add} className="mt-5 flex flex-wrap gap-3">
        <input
          ref={inputRef}
          data-autofocus
          aria-label="New track name"
          placeholder="New track name"
          required
          maxLength={MAX_TRACK_LENGTH}
          autoComplete="off"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className={`${controlClass} h-11 min-w-0 flex-1 basis-48`}
        />
        <button type="submit" disabled={pending} className={buttonClass.teal}>
          Add track
        </button>
      </form>
      <div className={error && "mt-4"}>
        <ErrorMessage message={error} />
      </div>
      {tracks.length === 0 ? (
        <p className="mt-6 text-center text-sm text-slate-500">
          No tracks yet. Add the first one above.
        </p>
      ) : (
        <ul className="mt-5 divide-y divide-slate-200 rounded-xl border border-slate-200">
          {tracks.map((track) => {
            const count = courses.filter(
              (course) => course.track === track.name,
            ).length;
            return (
              <li
                key={track.id}
                className="flex min-h-14 items-center justify-between gap-4 py-2 pr-2 pl-4"
              >
                <span className="min-w-0 font-medium [overflow-wrap:anywhere] text-slate-900">
                  {track.name}
                </span>
                {count > 0 ? (
                  <span className="shrink-0 pr-2 text-sm text-slate-500">
                    Used by {count} {count === 1 ? "course" : "courses"}
                  </span>
                ) : (
                  <button
                    type="button"
                    aria-label={`Delete ${track.name}`}
                    disabled={pending}
                    onClick={() =>
                      run(() => deleteTrack(track.id), "Track deleted.")
                    }
                    className={`shrink-0 ${buttonClass.smallRed}`}
                  >
                    Delete
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-3 text-sm leading-6 text-slate-500">
        To delete a track that is in use, first move its courses to another
        track. Students registered with a deleted track no longer see any
        courses.
      </p>
    </Modal>
  );
}
