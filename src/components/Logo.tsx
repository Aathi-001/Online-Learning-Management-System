import Image from "next/image";

/** The size it has in the header on larger screens. The file is sharper. */
export function Logo({ className }: { className?: string }) {
  return (
    <Image
      src="/logo.png"
      alt="BrightPath Learning Management System"
      width={192}
      height={48}
      priority
      className={className}
    />
  );
}
