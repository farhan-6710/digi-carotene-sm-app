import { googleAdsCredentialFields } from "@/features/growth-and-analytics/constants/accounts/googleAdsCredentialFields";
import type { AdAccountFieldsProps } from "@/features/growth-and-analytics/types/accountComponents";
import { PasswordInput } from "@/shared/components/PasswordInput";
import { formFieldClassName } from "@/shared/constants/formStyles";

/** Google: four API secrets. Meta: one system user access token. */
export function AdAccountSecretFields({ values, isEditing, onFieldChange }: AdAccountFieldsProps) {
  if (values.platform !== "google_ads") {
    return (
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
              : "Paste the system user access token"
          }
          className={formFieldClassName}
          containerClassName="mt-1"
        />
      </label>
    );
  }

  return (
    <>
      {googleAdsCredentialFields.map(({ field, label, editPlaceholder, newPlaceholder }) => (
        <label key={field} className="block text-xs font-semibold text-muted-foreground">
          {label}
          <PasswordInput
            value={values[field]}
            onChange={(event) => onFieldChange(field, event.target.value)}
            placeholder={isEditing ? editPlaceholder : newPlaceholder}
            className={formFieldClassName}
            containerClassName="mt-1"
          />
        </label>
      ))}
    </>
  );
}
