import { AccountClientField } from "@/features/growth-and-analytics/components/accounts/AccountClientField";
import { AdAccountSecretFields } from "@/features/growth-and-analytics/components/accounts/AdAccountSecretFields";
import { GrowthAdsPlatformToggle } from "@/features/growth-and-analytics/components/accounts/GrowthAdsPlatformToggle";
import { GrowthStaticComboBox } from "@/features/growth-and-analytics/components/shared/GrowthStaticComboBox";
import { currencyOptions } from "@/features/growth-and-analytics/constants/accounts/accountsData";
import type { AdAccountFieldsProps } from "@/features/growth-and-analytics/types/accountComponents";
import { BRAND } from "@/shared/constants/brand";
import { formFieldClassName } from "@/shared/constants/formStyles";

/** Form fields of the ad account dialog. */
export function AdAccountFields({ values, isEditing, onFieldChange }: AdAccountFieldsProps) {
  const isGoogle = values.platform === "google_ads";

  return (
    <div className="flex-1 space-y-4 overflow-y-auto py-1 pr-1">
      {!isEditing ? (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground">
            Platform
          </p>
          <GrowthAdsPlatformToggle
            value={values.platform}
            onChange={(platform) => onFieldChange("platform", platform)}
          />
        </div>
      ) : null}

      <AccountClientField
        clientId={values.clientId}
        clientName={values.clientName}
        placeholder="Select the client this ad account belongs to"
        onChange={(clientId) => onFieldChange("clientId", clientId)}
      />

      <label className="block text-xs font-semibold text-muted-foreground">
        Ad account name
        <input
          value={values.accountName}
          onChange={(event) =>
            onFieldChange("accountName", event.target.value)
          }
          placeholder={
            isGoogle
              ? "e.g. Armario Pro — Google Ads"
              : "e.g. Armario Pro — Ads"
          }
          className={formFieldClassName}
        />
      </label>

      <label className="block text-xs font-semibold text-muted-foreground">
        {isGoogle ? "Customer ID" : "Ad account ID"}
        <input
          value={values.adAccountId}
          onChange={(event) =>
            onFieldChange("adAccountId", event.target.value)
          }
          placeholder={
            isGoogle ? "e.g. 123-456-7890" : "e.g. act_1234567890"
          }
          className={formFieldClassName}
        />
      </label>

      {isGoogle ? (
        <label className="block text-xs font-semibold text-muted-foreground">
          Manager ID
          <input
            value={values.managerId}
            onChange={(event) =>
              onFieldChange("managerId", event.target.value)
            }
            placeholder={`${BRAND.name} MCC id, e.g. 987-654-3210`}
            className={formFieldClassName}
          />
        </label>
      ) : null}

      <GrowthStaticComboBox
        label="Currency"
        value={values.currencyCode}
        options={currencyOptions}
        onChange={(value) => onFieldChange("currencyCode", value)}
        placeholder="Select currency"
      />

      <AdAccountSecretFields
        values={values}
        isEditing={isEditing}
        onFieldChange={onFieldChange}
      />
    </div>
  );
}
