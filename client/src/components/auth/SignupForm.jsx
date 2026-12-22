import {
  AuthEmailField,
  AuthFormAlert,
  AuthPasswordField,
} from "@/components/auth/AuthFormFields";
import { AuthOAuthSignIn } from "@/components/auth/AuthOAuthSignIn";
import { authFormStyles } from "@/constants/auth/authFormStyles";
import { useSignupForm } from "@/hooks/auth/useSignupForm";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BRAND } from "@/constants/shared/brand";
import { cn } from "@/lib/utils";

export function SignupForm() {
  const {
    name,
    setName,
    email,
    setEmail,
    password,
    setPassword,
    error,
    setError,
    notice,
    isSubmitting,
    handleSubmit,
    clearError,
  } = useSignupForm();

  return (
    <div className="space-y-6">
      <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="signup-name" className={authFormStyles.label}>
            Name
          </Label>
          <Input
            id="signup-name"
            type="text"
            autoComplete="name"
            placeholder="Your full name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={authFormStyles.input}
            required
            disabled={isSubmitting}
          />
        </div>

        <AuthEmailField
          id="signup-email"
          value={email}
          onChange={setEmail}
          disabled={isSubmitting}
        />

        <AuthPasswordField
          id="signup-password"
          label="Password"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          placeholder="Create a password"
          disabled={isSubmitting}
        />

        {error ? <AuthFormAlert message={error} variant="error" /> : null}
        {notice ? <AuthFormAlert message={notice} variant="success" /> : null}

        <Button
          type="submit"
          className={cn(authFormStyles.submitButton, "mt-2")}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <LoadingSpinner size="sm" />
              Creating account...
            </>
          ) : (
            "Create account"
          )}
        </Button>
      </form>

      <AuthOAuthSignIn
        disabled={isSubmitting}
        isSignup
        onError={setError}
        onBeforeSignIn={clearError}
      />

      <p className="text-center text-xs text-muted-foreground">
        After sign-up you may need to wait until {BRAND.name} Management grants
        team or client portal access.
      </p>
    </div>
  );
}
