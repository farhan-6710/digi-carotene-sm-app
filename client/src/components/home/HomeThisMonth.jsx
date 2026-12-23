import { MonthNumbers } from "@/components/home/MonthNumbers";
import { PublishingComparison } from "@/components/home/PublishingComparison";
import { TopCommitments } from "@/components/home/TopCommitments";

// The tab This month of Home: the numbers of the chosen period, the comparison of two months, and the commitments
export function HomeThisMonth({ period }) {
  return (
    <>
      <MonthNumbers period={period} />
      <PublishingComparison />
      <TopCommitments />
    </>
  );
}
