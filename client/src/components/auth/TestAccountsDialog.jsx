import { useState } from "react";
import { useMutation } from "@tanstack/react-query";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { saveSession } from "@/lib/session";
import { login } from "@/services/auth/authService";

// The logins are in a file that git ignores, because the repo is public. Without the file the list is empty
const files = import.meta.glob("./testAccounts.private.js", { eager: true, import: "TEST_ACCOUNTS" });

// Only in development: a button that opens the list of test accounts, each with "Sign in"
export function TestAccountsDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const accounts = files["./testAccounts.private.js"] ?? [];

  // Sign in and save the session. AuthPage then opens the right portal
  const signInMutation = useMutation({
    mutationFn: ({ email, password }) => login({ email, password }),
    onSuccess: saveSession,
  });

  return (
    <>
      <Button type="button" variant="outline" className="w-full" onClick={() => setIsOpen(true)}>
        Test accounts
      </Button>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Test accounts</DialogTitle>
            <DialogDescription>They open the live data, so change only test records.</DialogDescription>
          </DialogHeader>
          {signInMutation.isError ? <ErrorBanner message={signInMutation.error.message} /> : null}
          {accounts.length === 0 ? <p>The file testAccounts.private.js is missing.</p> : null}
          <ul className="divide-y">
            {accounts.map((account) => (
              <li key={account.email} className="flex items-center justify-between gap-3 py-2">
                {account.name}
                <Button
                  type="button"
                  size="sm"
                  aria-label={`Sign in as ${account.name}`}
                  disabled={signInMutation.isPending}
                  onClick={() => signInMutation.mutate(account)}
                >
                  Sign in
                </Button>
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </>
  );
}
