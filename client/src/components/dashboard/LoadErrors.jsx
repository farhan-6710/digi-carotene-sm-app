import { ErrorBanner } from "@/components/shared/ErrorBanner";

// Says which parts of a list did not load. parts: { name, query }. "Try again" loads only those
export function LoadErrors({ parts }) {
  const failed = parts.filter(({ query }) => query.isError);
  if (!failed.length) return null;

  const names = failed.map(({ name }) => name).join(", ");
  return (
    <div className="p-4 sm:px-5">
      <ErrorBanner
        message={`Could not load: ${names}.`}
        onRetry={() => failed.forEach(({ query }) => void query.refetch())}
      />
    </div>
  );
}
