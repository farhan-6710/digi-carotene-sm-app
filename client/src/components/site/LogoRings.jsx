import { cn } from "@/lib/utils";

// Two cut rings in the colours of the logo, as decoration behind a card. Set the size and place with className
export function LogoRings({ className }) {
  return (
    <svg viewBox="0 0 400 400" fill="none" strokeWidth="46" aria-hidden="true" className={cn("pointer-events-none absolute", className)}>
      <path d="M188 30.4 A170 170 0 0 0 188 369.6" className="stroke-primary" />
      <path d="M212 30.4 A170 170 0 0 1 360.9 145" className="stroke-logo-orange" />
      <path d="M360.9 255 A170 170 0 0 1 212 369.6" className="stroke-logo-orange" />
    </svg>
  );
}
