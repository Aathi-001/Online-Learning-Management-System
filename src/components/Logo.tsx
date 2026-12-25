import Image from "next/image";

export function Logo({ className }: { className?: string }) {
  return (
    <Image
      src="/evalyn-logo.svg"
      alt="Evalyn"
      width={985}
      height={460}
      priority
      className={className}
    />
  );
}
