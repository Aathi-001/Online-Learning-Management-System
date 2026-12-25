import Link from "next/link";
import { EmptyState } from "@/components/ui/EmptyState";
import { buttonClass, cardClass } from "@/components/ui/styles";

export default function NotFound() {
  return (
    <div className={cardClass}>
      <EmptyState
        title="Page not found"
        action={
          <Link href="/" className={buttonClass.blue}>
            Go to the start page
          </Link>
        }
      >
        This page doesn&apos;t exist, or the course is no longer available.
      </EmptyState>
    </div>
  );
}
