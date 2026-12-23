import { ChartSkeleton } from "@/components/shared/ChartSkeleton";
import { StatsCards } from "@/components/shared/StatsCards";

// The number cards and two charts while the accounts load
export function OrganicNumbersSkeleton() {
  return (
    <>
      <StatsCards cards={[]} isLoading />
      <ChartSkeleton count={2} />
    </>
  );
}
