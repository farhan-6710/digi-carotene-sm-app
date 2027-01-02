import { AccountClientField } from "@/components/results/accounts/AccountClientField";
import { AccountTextField } from "@/components/results/accounts/AccountTextField";
import { ComboBox } from "@/components/shared/ComboBox";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { AD_PLATFORM_ICON, currencyOptions } from "@/constants/results/accounts/accounts";
import { AD_PLATFORM_ORDER, PLATFORM_LABEL } from "@/constants/results/shared/platforms";
import { FIELD_LABEL_CLASS } from "@/constants/shared/formStyles";
import { useOrganisation } from "@/hooks/organisation/useOrganisation";

const PLATFORMS = AD_PLATFORM_ORDER.map((platform) => ({
  id: platform,
  label: PLATFORM_LABEL[platform],
  icon: AD_PLATFORM_ICON[platform],
}));

// The fields of a Meta or Google ad account. The platform of a saved one can't change
export function AdAccountFields({ values, isEditing, disabled, onFieldChange }) {
  const { organisation_name } = useOrganisation();
  const isGoogle = values.platform === "google_ads";

  return (
    <>
      {isEditing ? null : (
        <div className="space-y-2">
          <p className={FIELD_LABEL_CLASS}>Platform</p>
          <ViewSwitch
            label="Ads platform"
            items={PLATFORMS}
            value={values.platform}
            onChange={(platform) => onFieldChange("platform", platform)}
          />
        </div>
      )}
      <AccountClientField
        clientId={values.client_id}
        clientName={values.client_name}
        disabled={disabled}
        onChange={(clientId) => onFieldChange("client_id", clientId)}
      />
      <AccountTextField
        label="Account name"
        value={values.account_name}
        onChange={(name) => onFieldChange("account_name", name)}
        placeholder={isGoogle ? "e.g. Bloom Skincare, Google" : "e.g. Bloom Skincare, Meta"}
        disabled={disabled}
      />
      <AccountTextField
        label={isGoogle ? "Customer ID" : "Ad account ID"}
        hint={isGoogle ? "At the top right in Google Ads." : "In Meta Ads Manager, next to the name of the account."}
        value={values.ad_account_id}
        onChange={(id) => onFieldChange("ad_account_id", id)}
        placeholder={isGoogle ? "e.g. 123-456-7890" : "e.g. act_1234567890"}
        disabled={disabled}
      />
      {isGoogle ? (
        <AccountTextField
          label="Manager ID"
          hint={`The ID of the ${organisation_name} manager account in Google Ads.`}
          value={values.manager_id}
          onChange={(id) => onFieldChange("manager_id", id)}
          placeholder="e.g. 987-654-3210"
          disabled={disabled}
        />
      ) : null}
      <label className={`${FIELD_LABEL_CLASS} space-y-2`}>
        <span>Currency</span>
        <ComboBox
          value={values.currency_code}
          onChange={(currency) => onFieldChange("currency_code", currency)}
          options={currencyOptions}
          placeholder="Choose the currency"
          listTitle="Currency"
          disabled={disabled}
        />
      </label>
    </>
  );
}
