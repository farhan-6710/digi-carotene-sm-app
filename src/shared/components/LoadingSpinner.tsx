import { Loader2 } from "lucide-react";

import { RowsSkeleton } from "@/shared/components/skeletons/RowsSkeleton";
import { cn } from "@/shared/lib/utils";
import type { CenteredLoadingProps, LoadingSpinnerProps, TableLoadingStateProps } from "@/shared/types/components";

const sizeClasses = {
  sm: "size-4",
  md: "size-6",
  lg: "size-8",
} as const;

export function LoadingSpinner({
  size = "md",
  className,
}: LoadingSpinnerProps) {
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

export function CenteredLoading({ className }: CenteredLoadingProps) {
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
export function TableLoadingState({ minHeight = 240 }: TableLoadingStateProps) {
  return <RowsSkeleton rows={Math.max(2, Math.round(minHeight / 64))} className="px-6" />;
}
