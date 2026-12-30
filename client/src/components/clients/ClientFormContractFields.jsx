import { ComboBox } from "@/components/shared/ComboBox";
import { DatePicker } from "@/components/shared/DatePicker";
import { MultiSelect } from "@/components/shared/MultiSelect";
import { Input } from "@/components/ui/input";
import { CLIENT_LIFECYCLE_OPTIONS } from "@/constants/clients/clientAccount";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { usePickerOptions } from "@/hooks/shared/usePickerOptions";
import { fetchTeamMembers } from "@/services/team/teamMembersService";

const LABEL_CLASS = "block text-xs font-semibold text-muted-foreground";

// The contract part of the client form: owner, lifecycle, services, retainer and dates
export function ClientFormContractFields({ values, onFieldChange, disabled }) {
  const { picklistOptions } = useCrmSettings();

  // Fetch the team members, who can be the account owner
  const members = usePickerOptions(QUERY_KEYS.TEAM_MEMBERS, fetchTeamMembers);

  return (
    <section className="@container space-y-4 border-t pt-5">
      <h3 className="font-semibold">Contract</h3>
      <div className="grid gap-4 @sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="account-owner" className={LABEL_CLASS}>
            Account owner
          </label>
          <ComboBox
            id="account-owner"
            value={values.accountOwnerId}
            onChange={(ownerId) => onFieldChange("accountOwnerId", ownerId)}
            options={members.items.map((member) => ({ value: member.id, label: member.member_name }))}
            isLoading={members.isLoading}
            emptyMessage={members.isLoadingError ? "The team could not be loaded." : undefined}
            onOpenChange={members.onOpenChange}
            disabled={disabled}
            placeholder="Select team member"
            listTitle="Select account owner"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="lifecycle" className={LABEL_CLASS}>
            Lifecycle
          </label>
          <ComboBox
            id="lifecycle"
            value={values.lifecycle}
            onChange={(lifecycle) => lifecycle && onFieldChange("lifecycle", lifecycle)}
            options={CLIENT_LIFECYCLE_OPTIONS}
            disabled={disabled}
            listTitle="Select lifecycle"
          />
        </div>
      </div>

      <MultiSelect
        id="client-services"
        label="Services"
        value={values.services}
        onChange={(services) => onFieldChange("services", services)}
        options={picklistOptions("service").map((item) => ({ value: item.key, label: item.label }))}
        placeholder="Select services"
        disabled={disabled}
      />

      <label className={`${LABEL_CLASS} space-y-2`}>
        <span>Monthly retainer (₹)</span>
        <Input
          type="number"
          min={0}
          inputMode="decimal"
          value={values.retainerMonthly}
          onChange={(event) => onFieldChange("retainerMonthly", event.target.value)}
          placeholder="e.g. 45000"
          disabled={disabled}
        />
      </label>

      <div className="grid gap-4 @sm:grid-cols-2">
        <DatePicker
          label="Contract start"
          value={values.contractStart}
          onChange={(date) => onFieldChange("contractStart", date)}
          clearable
          onClear={() => onFieldChange("contractStart", "")}
          disabled={disabled}
        />
        <DatePicker
          label="Renewal date"
          value={values.renewalDate}
          onChange={(date) => onFieldChange("renewalDate", date)}
          clearable
          onClear={() => onFieldChange("renewalDate", "")}
          disabled={disabled}
        />
      </div>
    </section>
  );
}
