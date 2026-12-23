import { authFormStyles } from "@/constants/auth/authFormStyles";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/shared/PasswordInput";

export function AuthNameField({ id, value, onChange, disabled = false }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>
        Name
      </Label>
      <Input
        id={id}
        type="text"
        autoComplete="name"
        placeholder="Your full name"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required
        disabled={disabled}
      />
    </div>
  );
}

export function AuthEmailField({
  id,
  value,
  onChange,
  disabled = false,
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>
        Email
      </Label>
      <Input
        id={id}
        type="email"
        autoComplete="email"
        placeholder="you@company.com"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required
        disabled={disabled}
      />
    </div>
  );
}

export function AuthPasswordField({
  id,
  label,
  value,
  onChange,
  disabled = false,
  autoComplete,
  placeholder,
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>
        {label}
      </Label>
      <PasswordInput
        id={id}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required
        disabled={disabled}
      />
    </div>
  );
}

// The message above a sign-in form, such as a wrong password
export function AuthFormAlert({ message, variant }) {
  const className =
    variant === "success" ? authFormStyles.successAlert : authFormStyles.errorAlert;

  return (
    <p className={className} role={variant === "success" ? "status" : "alert"}>
      {message}
    </p>
  );
}
