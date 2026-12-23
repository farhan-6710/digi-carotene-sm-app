import { LogOut } from "lucide-react";

import { SignOutDialog } from "@/components/layout/SignOutDialog";
import { Button } from "@/components/ui/button";
import { useSignOutConfirm } from "@/hooks/auth/useSignOutConfirm";

// "Sign out" at the top of the account page. It asks first
export function SignOutButton() {
  const signOut = useSignOutConfirm();

  return (
    <>
      <Button type="button" variant="outline" onClick={() => signOut.setIsOpen(true)}>
        <LogOut aria-hidden="true" />
        Sign out
      </Button>
      <SignOutDialog signOut={signOut} />
    </>
  );
}
