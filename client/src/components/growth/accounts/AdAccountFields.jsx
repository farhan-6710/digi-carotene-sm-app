import { AccountClientField } from "@/components/growth/accounts/AccountClientField";
import { GrowthAdsPlatformToggle } from "@/components/growth/accounts/GrowthAdsPlatformToggle";
import { GrowthStaticComboBox } from "@/components/growth/shared/GrowthStaticComboBox";
import { currencyOptions } from "@/constants/growth/accounts/accountsData";
import { BRAND } from "@/constants/shared/brand";
import { formFieldClassName } from "@/constants/shared/formStyles";

/** Form fields of the ad account dialog. */
export function AdAccountFields({ values, isEditing, onFieldChange }) {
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
        clientId={values.client_id}
        clientName={values.client_name}
        placeholder="Select the client this ad account belongs to"
        onChange={(clientId) => onFieldChange("client_id", clientId)}
      />

      <label className="block text-xs font-semibold text-muted-foreground">
        Ad account name
        <input
          value={values.account_name}
          onChange={(event) =>
            onFieldChange("account_name", event.target.value)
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
          value={values.ad_account_id}
          onChange={(event) =>
            onFieldChange("ad_account_id", event.target.value)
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
            value={values.manager_id}
            onChange={(event) =>
              onFieldChange("manager_id", event.target.value)
            }
            placeholder={`${BRAND.name} MCC id, e.g. 987-654-3210`}
            className={formFieldClassName}
          />
        </label>
      ) : null}

      <GrowthStaticComboBox
        label="Currency"
        value={values.currency_code}
        options={currencyOptions}
        onChange={(value) => onFieldChange("currency_code", value)}
        placeholder="Select currency"
      />
    </div>
  );
}
