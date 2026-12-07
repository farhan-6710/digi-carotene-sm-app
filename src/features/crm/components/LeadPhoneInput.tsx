import { useMemo } from "react";
import type { CountryCode } from "libphonenumber-js";

import type { LeadPhoneInputProps } from "@/features/crm/types/formComponents";
import { phoneCountryOptions } from "@/features/crm/utils/phoneCountryUtils";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { cn } from "@/shared/lib/utils";
import { ComboBox } from "@/shared/components/ComboBox";

/** Country picker (default India) + national number. */
export function LeadPhoneInput({
  id,
  country,
  phone,
  onCountryChange,
  onPhoneChange,
  onBlur,
  disabled = false,
}: LeadPhoneInputProps) {
  const options = useMemo(() => phoneCountryOptions(), []);

  return (
    <div className="mt-2 flex gap-2">
      <div className="w-36 shrink-0">
        <ComboBox
          value={country}
          onChange={(next) => next && onCountryChange(next as CountryCode)}
          options={options}
          listTitle="Country code"
          placeholder="Country"
          disabled={disabled}
          openDownward
        />
      </div>
      <input
        id={id}
        type="tel"
        inputMode="tel"
        value={phone}
        onChange={(event) => onPhoneChange(event.target.value)}
        onBlur={onBlur}
        placeholder="98765 43210"
        disabled={disabled}
        className={cn(formFieldClassName, "mt-0 min-w-0 flex-1")}
      />
    </div>
  );
}
