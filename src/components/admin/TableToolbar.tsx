"use client";

import { useState, type ReactNode } from "react";
import { PAGE_SIZES } from "@/components/ui/Pagination";
import { Select, type SelectOption } from "@/components/ui/Select";
import { controlClass } from "@/components/ui/styles";

/** The search, filters and pages of an admin table. An empty filter means all. */
export function useTableFilters(tracks: string[]) {
  const [search, setSearch] = useState("");
  const [chosenTrack, setChosenTrack] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZES[0]);
  // The chosen track can disappear when an admin deletes it.
  const track = tracks.includes(chosenTrack) ? chosenTrack : "";
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);

  /** A new filter starts at the first page again. */
  const fromFirstPage = (set: (value: string) => void) => (value: string) => {
    set(value);
    setPage(1);
  };

  return {
    search,
    track,
    status,
    page,
    setPage,
    pageSize,
    setPageSize: (size: number) => {
      setPageSize(size);
      setPage(1);
    },
    setSearch: fromFirstPage(setSearch),
    setTrack: fromFirstPage(setChosenTrack),
    setStatus: fromFirstPage(setStatus),
    /** Does the text contain every word of the search? */
    matchesSearch: (text: string) => {
      const lowerText = text.toLowerCase();
      return words.every((word) => lowerText.includes(word));
    },
  };
}

interface TableToolbarProps {
  title: ReactNode;
  /** The id of the title, for the section around the table. */
  titleId: string;
  /** The total beside the title, such as "22 total". */
  count: string;
  searchLabel: string;
  searchPlaceholder: string;
  tracks: string[];
  statuses: SelectOption[];
  filters: ReturnType<typeof useTableFilters>;
}

export function TableToolbar({
  title,
  titleId,
  count,
  searchLabel,
  searchPlaceholder,
  tracks,
  statuses,
  filters,
}: TableToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:px-7">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h2 id={titleId} className="text-lg font-bold text-slate-900">
          {title}
        </h2>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium whitespace-nowrap text-slate-600">
          {count}
        </span>
      </div>
      <div className="grid w-full gap-3 min-[480px]:grid-cols-2 lg:flex lg:w-auto">
        <input
          type="search"
          aria-label={searchLabel}
          placeholder={searchPlaceholder}
          value={filters.search}
          onChange={(event) => filters.setSearch(event.target.value)}
          className={`${controlClass} h-11 min-[480px]:col-span-2 lg:w-56`}
        />
        <Select
          aria-label="Filter by track"
          value={filters.track}
          onChange={filters.setTrack}
          options={[
            { value: "", label: "All Tracks" },
            ...tracks.map((name) => ({ value: name, label: name })),
          ]}
          className="h-11 min-w-0 lg:w-56"
        />
        <Select
          aria-label="Filter by status"
          value={filters.status}
          onChange={filters.setStatus}
          options={[{ value: "", label: "All Status" }, ...statuses]}
          className="h-11 min-w-0 lg:w-40"
        />
      </div>
    </div>
  );
}
