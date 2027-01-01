import { RowsSkeleton } from "@/components/shared/RowsSkeleton";

// The card of the public form while it loads
export function IntakeFormSkeleton() {
  return (
    <div className="mx-auto max-w-lg card-surface p-5 sm:p-6">
      <RowsSkeleton rows={5} />
    </div>
  );
}
