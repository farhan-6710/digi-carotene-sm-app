import { cn } from "@/lib/utils";

// The content of a page, with space between its parts. className can change that space
export function PageContent({ className, children }) {
  return <div className={cn("w-full min-w-0 space-y-section", className)}>{children}</div>;
}
