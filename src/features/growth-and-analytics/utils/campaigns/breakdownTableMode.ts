import type { DemographicBreakdown } from "@/features/growth-and-analytics/types/demographics";
import type { BreakdownTableMode } from "@/features/growth-and-analytics/types/metricTableComponents";

/**
 * Which demographic split a metrics table shows. Age + gender is two-dimensional;
 * placement wins over age / gender for the title. Without a split the table uses `defaultColumns`.
 */
export function getBreakdownTableMode(
  breakdowns: DemographicBreakdown[],
  showDemographicBreakdown: boolean,
  defaultColumns: { label: string }[],
): BreakdownTableMode {
  const effectiveBreakdowns = showDemographicBreakdown ? breakdowns : [];
  const hasAge = effectiveBreakdowns.includes("age");
  const hasGender = effectiveBreakdowns.includes("gender");
  const hasPlacement = effectiveBreakdowns.includes("placement");
  const isBreakdown = hasAge || hasGender || hasPlacement;
  const isTwoDimensional = hasAge && hasGender;

  let leadingColumns = defaultColumns;
  if (isTwoDimensional) leadingColumns = [{ label: "AGE" }, { label: "GENDER" }];
  else if (hasAge) leadingColumns = [{ label: "AGE" }];
  else if (hasGender) leadingColumns = [{ label: "GENDER" }];
  else if (hasPlacement) leadingColumns = [{ label: "PLACEMENT" }];

  return {
    hasAge,
    hasGender,
    hasPlacement,
    isBreakdown,
    isTwoDimensional,
    leadingColumns,
    breakdownTitle: hasPlacement ? "Placement" : "Age & gender",
  };
}
