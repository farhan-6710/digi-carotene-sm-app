import { useMemo } from "react";

import { CLIENT_LIFECYCLE_OPTIONS } from "@/features/clients-management/constants/clientAccount";
import type { ClientLifecycle } from "@/features/clients-management/types/types";
import type { ClientDialogBasicFieldsProps } from "@/features/clients-management/types/components";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import { useTeamMembersQuery } from "@/features/team-management/hooks/useTeamMembersQuery";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { ComboBox } from "@/shared/components/ComboBox";
import { MultiSelect } from "@/shared/components/MultiSelect";

/** Account fields (E3-S3): owner, services, retainer, contract dates, lifecycle. */
export function ClientDialogAccountFields({
  values,
  onFieldChange,
  disabled = false,
}: ClientDialogBasicFieldsProps) {
  const { picklistOptions } = useCrmConfig();
  const { members, isLoading } = useTeamMembersQuery();
  const ownerOptions = useMemo(
    () => members.map((member) => ({ value: member.id, label: member.member_name })),
    [members],
  );
  const serviceOptions = picklistOptions("service").map((item) => ({
    value: item.key,
    label: item.label,
  }));

  return (
    <fieldset className="grid gap-4 border-t border-border/60 pt-4 sm:grid-cols-2">
      <legend className="sr-only">Account</legend>
      <div className="space-y-2">
        <span className="block text-xs font-semibold text-muted-foreground">Account owner</span>
        <ComboBox
          value={values.accountOwnerId}
          onChange={(next) => onFieldChange("accountOwnerId", next)}
          options={ownerOptions}
          isLoading={isLoading}
          disabled={disabled}
          mode="value"
          placeholder="Select team member"
          listTitle="Select account owner"
        />
      </div>
      <div className="space-y-2">
        <span className="block text-xs font-semibold text-muted-foreground">Lifecycle</span>
        <ComboBox
          value={values.lifecycle}
          onChange={(next) => next && onFieldChange("lifecycle", next as ClientLifecycle)}
          options={CLIENT_LIFECYCLE_OPTIONS}
          disabled={disabled}
          mode="value"
          listTitle="Select lifecycle"
        />
      </div>
      <div className="sm:col-span-2">
        <MultiSelect
          label="Services"
          value={values.services}
          onChange={(next) => onFieldChange("services", next)}
          options={serviceOptions}
          placeholder="Select services"
          disabled={disabled}
        />
      </div>
      <label className="block text-xs font-semibold text-muted-foreground">
        Monthly retainer (₹)
        <input
          type="number"
          min={0}
          inputMode="decimal"
          value={values.retainerMonthly}
          onChange={(event) => onFieldChange("retainerMonthly", event.target.value)}
          placeholder="e.g. 45000"
          disabled={disabled}
          className={formFieldClassName}
        />
      </label>
      <label className="block text-xs font-semibold text-muted-foreground">
        Contract start
        <input
          type="date"
          value={values.contractStart}
          onChange={(event) => onFieldChange("contractStart", event.target.value)}
          disabled={disabled}
          className={formFieldClassName}
        />
      </label>
      <label className="block text-xs font-semibold text-muted-foreground">
        Renewal date
        <input
          type="date"
          value={values.renewalDate}
          min={values.contractStart || undefined}
          onChange={(event) => onFieldChange("renewalDate", event.target.value)}
          disabled={disabled}
          className={formFieldClassName}
        />
      </label>
    </fieldset>
  );
}
