import Link from "next/link";
import { buttonClass } from "@/components/ui/styles";

interface BackButtonProps {
  href: string;
  /** Where it leads, for screen readers, such as "Back to Courses". */
  label: string;
}

export function BackButton({ href, label }: BackButtonProps) {
  return (
    <Link href={href} aria-label={label} className={buttonClass.smallOutline}>
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-4"
      >
        <path d="M13 8H3M7.5 3.5 3 8l4.5 4.5" />
      </svg>
      Back
    </Link>
  );
}
