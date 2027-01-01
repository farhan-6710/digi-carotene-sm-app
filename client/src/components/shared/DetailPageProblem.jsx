import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorBanner } from "@/components/shared/ErrorBanner";

const NOT_FOUND = 404;

// Why a detail page has nothing to show. Not there, or not for this person: trying again can't help.
// Everything else did not load, so it offers "Try again". name: the word for the record, such as "project"
export function DetailPageProblem({ error, name, onRetry }) {
  if (error && error.status !== NOT_FOUND) return <ErrorBanner message={error.message} onRetry={onRetry} />;
  return (
    <EmptyState picture="nothing-found" message={`This ${name} is not here. It may be deleted, or you may not see it.`} />
  );
}
