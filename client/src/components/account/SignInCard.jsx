import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { KeyRound } from "lucide-react";

import { AccountCard } from "@/components/account/AccountCard";
import { PasswordFormSheet } from "@/components/account/PasswordFormSheet";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/auth/useAuth";
import { getSignInWays } from "@/utils/account/signInWays";
import { getUserEmail } from "@/utils/auth/authUserDisplay";

// How the person signs in, what a password means for them, and the button to set or change it.
// emailHelp: who can change the email
export function SignInCard({ emailHelp }) {
  const { user } = useAuth();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { ways, help, buttonLabel } = getSignInWays(user);

  return (
    <>
      <AccountCard
        title="Signing in"
        rows={[
          { label: "Email", value: getUserEmail(user), hint: emailHelp },
          { label: "You sign in with", value: ways },
        ]}
      >
        <p className="text-muted-foreground">{help}</p>
        <Button type="button" variant="outline" className="mt-3" onClick={() => setIsFormOpen(true)}>
          <KeyRound aria-hidden="true" />
          {buttonLabel}
        </Button>
      </AccountCard>
      <AnimatePresence>
        {isFormOpen ? <PasswordFormSheet title={buttonLabel} onClose={() => setIsFormOpen(false)} /> : null}
      </AnimatePresence>
    </>
  );
}
