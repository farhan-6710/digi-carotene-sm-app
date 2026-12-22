import { AccountClientField } from "@/features/growth-and-analytics/components/accounts/AccountClientField";
import { GrowthStaticComboBox } from "@/features/growth-and-analytics/components/shared/GrowthStaticComboBox";
import { platformOptions } from "@/features/growth-and-analytics/constants/accounts/accountsData";
import { formFieldClassName } from "@/shared/constants/formStyles";

/** Form fields of the organic account dialog. */
export function OrganicAccountFields({ values, onFieldChange }) {
  return (
    <div className="flex-1 space-y-4 overflow-y-auto py-1 pr-1">
      <AccountClientField
        clientId={values.clientId}
        clientName={values.clientName}
        placeholder="Select the client this account belongs to"
        onChange={(clientId) => onFieldChange("clientId", clientId)}
      />

      <GrowthStaticComboBox
        label="Platform"
        value={values.platform}
        options={platformOptions}
        onChange={(value) =>
          onFieldChange("platform", value)
        }
        placeholder="Select platform"
      />

      <label className="block text-xs font-semibold text-muted-foreground">
        Account name
        <input
          value={values.accountName}
          onChange={(event) => onFieldChange("accountName", event.target.value)}
          placeholder="e.g. Armario Pro"
          className={formFieldClassName}
        />
      </label>

      <label className="block text-xs font-semibold text-muted-foreground">
        Account ID
        <input
          value={values.accountId}
          onChange={(event) => onFieldChange("accountId", event.target.value)}
          placeholder="e.g. 17841400000000001"
          className={formFieldClassName}
        />
      </label>
    </div>
  );
}
