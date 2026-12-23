import { cn } from "@/lib/utils";

// Age + gender cells, or the single age / gender / placement cell, at the start of a breakdown row
export function DemographicLeadingCells({ row, mode }) {
  const { hasAge, hasGender, isTwoDimensional } = mode;

  if (isTwoDimensional) {
    return (
      <>
        <div className="text-sm font-medium text-foreground">
          {row.age ?? ""}
        </div>
        <div className={cn("text-sm text-foreground", row.isAgeSummary && "font-medium")}>
          {row.gender ?? ""}
        </div>
      </>
    );
  }

  return (
    <div className="text-sm font-medium text-foreground">
      {(hasAge ? row.age : hasGender ? row.gender : row.placement) ?? ""}
    </div>
  );
}
