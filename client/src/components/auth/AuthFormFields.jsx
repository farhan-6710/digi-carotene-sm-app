import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { PasswordInput } from "@/components/shared/PasswordInput";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authErrorText } from "@/utils/auth/authErrorText";

// A text field of a sign-in form. The other props go to the input
export function AuthField({ id, label, onChange, ...props }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} required onChange={(event) => onChange(event.target.value)} {...props} />
    </div>
  );
}

// A password field. hint: what the password needs. labelAction: a link next to the label
export function AuthPasswordField({ id, label, hint, labelAction, onChange, ...props }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <Label htmlFor={id}>{label}</Label>
        {labelAction}
      </div>
      <PasswordInput
        id={id}
        required
        aria-describedby={hint ? `${id}-hint` : undefined}
        onChange={(event) => onChange(event.target.value)}
        {...props}
      />
      {hint ? (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

// What went wrong, in plain words, above the button of a sign-in form
export function AuthFormError({ message }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-destructive">
      {authErrorText(message)}
    </p>
  );
}

// The one main button of a sign-in form
export function AuthSubmitButton({ isSaving, savingLabel, children }) {
  return (
    <Button type="submit" variant="accent" className="w-full" disabled={isSaving}>
      {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
      {isSaving ? savingLabel : children}
    </Button>
  );
}
