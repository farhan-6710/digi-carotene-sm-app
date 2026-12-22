import { Loader2 } from "lucide-react";

import { RowsSkeleton } from "@/shared/components/skeletons/RowsSkeleton";
import { cn } from "@/shared/lib/utils";

const sizeClasses = {
  sm: "size-4",
  md: "size-6",
  lg: "size-8",
};

export function LoadingSpinner({
  size = "md",
  className,
}) {
  return (
    <Loader2
      className={cn(
        "animate-spin text-muted-foreground",
        sizeClasses[size],
        className,
      )}
      aria-hidden="true"
    />
  );
}

export function CenteredLoading({ className }) {
  return (
    <div
      className={cn(
        "flex min-h-dvh items-center justify-center bg-background text-foreground",
        className,
      )}
    >
      <LoadingSpinner />
    </div>
  );
}

/** Content (not action) loading: skeleton rows about `minHeight` tall. */
export function TableLoadingState({ minHeight = 240 }) {
  return <RowsSkeleton rows={Math.max(2, Math.round(minHeight / 64))} className="px-6" />;
}
