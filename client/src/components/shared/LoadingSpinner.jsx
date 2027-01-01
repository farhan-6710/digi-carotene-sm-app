import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

const sizeClasses = {
  sm: "size-4",
  md: "size-6",
};

// The turning circle while something loads or saves. On a coloured button give it "text-current"
export function LoadingSpinner({ size = "md", className }) {
  return (
    <Loader2
      className={cn(
        "animate-spin text-primary",
        sizeClasses[size],
        className,
      )}
      aria-hidden="true"
    />
  );
}
