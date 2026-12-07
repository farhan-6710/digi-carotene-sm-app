import { AccountClientField } from "@/features/growth-and-analytics/components/accounts/AccountClientField";
import { GrowthStaticComboBox } from "@/features/growth-and-analytics/components/shared/GrowthStaticComboBox";
import { platformOptions } from "@/features/growth-and-analytics/constants/accounts/accountsData";
import type { OrganicAccountFieldsProps } from "@/features/growth-and-analytics/types/accountComponents";
import type { GrowthPlatform } from "@/features/growth-and-analytics/types/types";
import { PasswordInput } from "@/shared/components/PasswordInput";
import { BRAND } from "@/shared/constants/brand";
import { formFieldClassName } from "@/shared/constants/formStyles";

/** Form fields of the organic account dialog. */
export function OrganicAccountFields({ values, isEditing, onFieldChange }: OrganicAccountFieldsProps) {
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
          onFieldChange("platform", value as GrowthPlatform)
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

      <label className="block text-xs font-semibold text-muted-foreground">
        Access token
        <PasswordInput
          value={values.accessToken}
          onChange={(event) =>
            onFieldChange("accessToken", event.target.value)
          }
          placeholder={
            isEditing
              ? "Paste a new token to refresh from Meta"
              : `Paste ${BRAND.name}’s long-lived system user token`
          }
          className={formFieldClassName}
          containerClassName="mt-1"
        />
      </label>
    </div>
  );
}
