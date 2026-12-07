import { MobileLabel } from "@/features/growth-and-analytics/components/tables/tableBits";
import type { DemographicLeadingCellsProps } from "@/features/growth-and-analytics/types/metricTableComponents";
import { cn } from "@/shared/lib/utils";

/** Age + gender cells, or the single age / gender / placement cell, at the start of a breakdown row. */
export function DemographicLeadingCells({ row, mode }: DemographicLeadingCellsProps) {
  const { hasAge, hasGender, isTwoDimensional } = mode;

  if (isTwoDimensional) {
    return (
      <>
        <div className="text-sm font-medium text-foreground">
          <MobileLabel>AGE</MobileLabel>
          {row.age ?? ""}
        </div>
        <div className={cn("text-sm text-foreground", row.isAgeSummary && "font-medium")}>
          <MobileLabel>GENDER</MobileLabel>
          {row.gender ?? ""}
        </div>
      </>
    );
  }

  return (
    <div className="text-sm font-medium text-foreground">
      <MobileLabel>
        {hasAge ? "AGE" : hasGender ? "GENDER" : "PLACEMENT"}
      </MobileLabel>
      {(hasAge ? row.age : hasGender ? row.gender : row.placement) ?? ""}
    </div>
  );
}
