import { PageHeader } from "@/shared/components/PageHeader";
import { Phantom } from "@/shared/components/Phantom";
import { RowsSkeleton } from "@/shared/components/skeletons/RowsSkeleton";
import type { DetailPageLoadingProps } from "@/shared/types/components";

/** Detail page skeleton: title card, then a main list beside a details card. */
export function DetailPageLoading({ backButton }: DetailPageLoadingProps) {
  return (
    <section className="space-y-6">
      {backButton ? <PageHeader backButton={backButton} /> : null}
      <Phantom>
        <div className="space-y-2 rounded-2xl border border-border bg-card p-6">
          <h1 className="text-2xl font-semibold">Placeholder page title</h1>
          <p className="text-sm">A line describing this record and its status</p>
        </div>
      </Phantom>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="rounded-2xl border border-border bg-card px-6 py-2">
          <RowsSkeleton rows={5} />
        </div>
        <div className="rounded-2xl border border-border bg-card px-6 py-2">
          <RowsSkeleton rows={4} />
        </div>
      </div>
    </section>
  );
}
