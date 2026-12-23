import { BackLink } from "@/components/shared/BackLink";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { PageHeader } from "@/components/shared/PageHeader";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";

// A page of one item while it loads: the link back works, the title, the list and the details shimmer
export function DetailPageSkeleton({ back }) {
  return (
    <section className="space-y-6">
      <div className="space-y-2">
        {back ? <BackLink {...back} /> : null}
        <LoadingSkeleton>
          <PageHeader heading="Name of the item" description="A line describing this record and its status" />
        </LoadingSkeleton>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="rounded-xl border bg-card px-6 py-2">
          <RowsSkeleton rows={5} />
        </div>
        <div className="rounded-xl border bg-card px-6 py-2">
          <RowsSkeleton rows={4} />
        </div>
      </div>
    </section>
  );
}
