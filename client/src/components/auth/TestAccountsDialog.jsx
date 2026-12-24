import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { saveSession } from "@/lib/session";
import { fetchTestAccounts, loginTestAccount } from "@/services/auth/testAccountsService";

// Only in development: a button that opens the list of test accounts, each with "Sign in"
export function TestAccountsDialog() {
  const [isOpen, setIsOpen] = useState(false);

  // Fetch the names of the test accounts
  const { data: accounts = [], isPending, isError, error, refetch } = useQuery({
    queryKey: QUERY_KEYS.TEST_ACCOUNTS,
    queryFn: fetchTestAccounts,
    enabled: isOpen,
  });

  // Sign in and save the session. AuthPage then opens the right portal
  const signInMutation = useMutation({
    mutationFn: (name) => loginTestAccount({ name }),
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
            <DialogDescription>Only in development. They open the live data, so change only test records.</DialogDescription>
          </DialogHeader>
          {isPending ? <RowsSkeleton rows={8} /> : null}
          {isError ? <ErrorBanner message={error.message} onRetry={refetch} /> : null}
          {signInMutation.isError ? <ErrorBanner message={signInMutation.error.message} /> : null}
          {!isPending && !isError && accounts.length === 0 ? <p>Add the accounts to TEST_ACCOUNTS in server/.env.</p> : null}
          <ul className="divide-y">
            {accounts.map(({ name }) => (
              <li key={name} className="flex items-center justify-between gap-3 py-2">
                {name}
                <Button
                  type="button"
                  size="sm"
                  aria-label={`Sign in as ${name}`}
                  disabled={signInMutation.isPending}
                  onClick={() => signInMutation.mutate(name)}
                >
                  {signInMutation.isPending && signInMutation.variables === name ? (
                    <LoadingSpinner size="sm" className="text-current" />
                  ) : null}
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
