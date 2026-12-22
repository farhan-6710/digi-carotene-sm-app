import { useQuery } from "@tanstack/react-query";

import { CLIENT_LIFECYCLE_OPTIONS } from "@/constants/clients/clientAccount";
import { useCrmConfig } from "@/providers/crmConfigContext";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { ComboBox } from "@/components/shared/ComboBox";
import { MultiSelect } from "@/components/shared/MultiSelect";

/** Account fields (E3-S3): owner, services, retainer, contract dates, lifecycle. */
export function ClientFormAccountFields({
  values,
  onFieldChange,
  disabled = false,
}) {
  const { picklistOptions } = useCrmConfig();

  // Fetch the team members, who can be the account owner
  const members = useQuery({ queryKey: QUERY_KEYS.TEAM_MEMBERS, queryFn: fetchTeamMembers });
  const ownerOptions = (members.data ?? []).map((member) => ({ value: member.id, label: member.member_name }));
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
          isLoading={members.isPending}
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
          onChange={(next) => next && onFieldChange("lifecycle", next)}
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
