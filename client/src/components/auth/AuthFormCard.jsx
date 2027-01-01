import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { LoginForm } from "@/components/auth/LoginForm";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { SignupForm } from "@/components/auth/SignupForm";
import { FadeInOnChange } from "@/components/shared/FadeInOnChange";
import { AUTH_FORM_TYPES } from "@/constants/auth/auth";

const FORMS = {
  [AUTH_FORM_TYPES.login]: LoginForm,
  [AUTH_FORM_TYPES.signup]: SignupForm,
  [AUTH_FORM_TYPES.forgotPassword]: ForgotPasswordForm,
  [AUTH_FORM_TYPES.resetPassword]: ResetPasswordForm,
};

// The card with the form for signing in, signing up or a new password. view: one of AUTH_FORM_TYPES
export function AuthFormCard({ view }) {
  const Form = FORMS[view];

  return (
    <div className="card-surface p-5 sm:p-7">
      <FadeInOnChange tab={view} className="space-y-6">
        <Form />
      </FadeInOnChange>
    </div>
  );
}
