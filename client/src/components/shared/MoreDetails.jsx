import { ChevronDown } from "lucide-react";

// The fields of a form that are seldom needed, closed at first. isOpen: open them, because one of them must be filled
export function MoreDetails({ label = "More details", isOpen, children }) {
  return (
    <details open={isOpen} className="group border-t pt-1">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-md font-semibold outline-none focus-visible:ring-2 focus-visible:ring-primary [&::-webkit-details-marker]:hidden">
        <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden="true" />
        {label}
      </summary>
      <div className="space-y-section pt-2">{children}</div>
    </details>
  );
}
