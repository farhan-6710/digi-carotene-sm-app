import { useState } from "react";
import { ChevronDown } from "lucide-react";

import { LeadNumbers } from "@/components/today/LeadNumbers";
import { MonthNumbers } from "@/components/today/MonthNumbers";
import { PublishingComparison } from "@/components/today/PublishingComparison";
import { TopCommitments } from "@/components/today/TopCommitments";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { Button } from "@/components/ui/button";
import { usePeriod } from "@/hooks/shared/usePeriod";
import { cn } from "@/lib/utils";

// The numbers of the agency, last on Today and closed at first, so that Today loads fast. They move to Reports later
export function ThisMonth({ isApprover }) {
  const [isOpen, setIsOpen] = useState(false);
  const { period, periodProps } = usePeriod();

  return (
    <section aria-labelledby="this-month" className="space-y-5 border-t pt-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="this-month" className="section-title">
            This month
          </h2>
          <p className="mt-1 text-muted-foreground">Posts, the comparison with another month, and commitments.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isOpen ? <PeriodPicker {...periodProps} /> : null}
          <Button type="button" variant="outline" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? "Hide numbers" : "Show numbers"}
            <ChevronDown className={cn(isOpen && "rotate-180")} aria-hidden="true" />
          </Button>
        </div>
      </div>

      {isOpen ? (
        <>
          <MonthNumbers period={period} hasPeopleNumbers={isApprover} />
          <LeadNumbers />
          <PublishingComparison />
          <TopCommitments />
        </>
      ) : null}
    </section>
  );
}
