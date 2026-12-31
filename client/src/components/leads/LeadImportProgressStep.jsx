import { LoadingSpinner } from "@/components/shared/LoadingSpinner";

// While the import runs: how many rows are done
export function LeadImportProgressStep({ done, total }) {
  return (
    <p className="flex items-center gap-2 text-muted-foreground">
      <LoadingSpinner size="sm" className="text-current" /> Importing… {done} of {total} rows are done. Keep this page open.
    </p>
  );
}
