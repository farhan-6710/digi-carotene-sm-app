import { Clapperboard } from "lucide-react";
import { useMemo } from "react";

import { getProductionPlanDisplayLabel } from "@/utils/production-plans/productionPlanFormUtils";
import { fetchProductionPlans } from "@/services/production-plans/productionPlansService";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePickerOptions } from "@/hooks/shared/usePickerOptions";
import { MultiSelect } from "@/components/shared/MultiSelect";

// Picks one or more production plans. excludePlanIds: plans to leave out of the list
export function ProductionPlanMultiSelect({
  value,
  onChange,
  disabled = false,
  excludePlanIds = [],
  placeholder = "Select plans",
}) {
  const { items: plans, isLoading, onOpenChange } = usePickerOptions(QUERY_KEYS.PRODUCTION_PLANS, fetchProductionPlans);

  const options = useMemo(
    () =>
      plans.map((plan) => ({
        value: plan.id,
        label: getProductionPlanDisplayLabel(plan),
        icon: <Clapperboard className="size-3.5 opacity-70" />,
      })),
    [plans],
  );

  return (
    <MultiSelect
      value={value}
      onChange={onChange}
      options={options}
      isLoading={isLoading}
      disabled={disabled}
      placeholder={placeholder}
      emptyMessage="No plans left to assign."
      excludeValues={excludePlanIds}
      onOpenChange={onOpenChange}
    />
  );
}
