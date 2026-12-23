import { LoadingSpinner } from "@/components/shared/LoadingSpinner";

// A spinner in the middle of an empty page, while it is not clear yet which page opens
export function FullPageSpinner() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background text-foreground">
      <LoadingSpinner />
    </div>
  );
}
