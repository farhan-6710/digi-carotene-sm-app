import { AccountClientField } from "@/components/growth/accounts/AccountClientField";
import { AccountTextField } from "@/components/growth/accounts/AccountTextField";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { ORGANIC_PLATFORM_ICON } from "@/constants/growth/accounts/accounts";
import { ORGANIC_PLATFORM_ORDER, PLATFORM_LABEL } from "@/constants/growth/shared/growthPlatforms";

// The fields of an Instagram account or Facebook Page
export function OrganicAccountFields({ values, clientName, disabled, onFieldChange }) {
  const isFacebook = values.platform === "facebook";
  const platforms = ORGANIC_PLATFORM_ORDER.map((platform) => ({
    id: platform,
    label: PLATFORM_LABEL[platform],
    icon: ORGANIC_PLATFORM_ICON[platform],
    disabled,
  }));

  return (
    <>
      <div className="space-y-2">
        <p className="text-xs font-semibold text-muted-foreground">Platform</p>
        <ViewSwitch
          label="Platform"
          items={platforms}
          value={values.platform}
          onChange={(platform) => onFieldChange("platform", platform)}
        />
      </div>
      <AccountClientField
        clientId={values.client_id}
        clientName={clientName}
        disabled={disabled}
        onChange={(clientId) => onFieldChange("client_id", clientId)}
      />
      <AccountTextField
        label="Account name"
        value={values.account_name}
        onChange={(name) => onFieldChange("account_name", name)}
        placeholder="e.g. Bloom Skincare"
        disabled={disabled}
      />
      <AccountTextField
        label={isFacebook ? "Page ID" : "Account ID"}
        hint={`The long number from Meta, not the ${isFacebook ? "name of the Page" : "@name"}.`}
        value={values.account_id}
        onChange={(id) => onFieldChange("account_id", id)}
        placeholder={isFacebook ? "e.g. 109250000000001" : "e.g. 17841400000000001"}
        disabled={disabled}
      />
    </>
  );
}
