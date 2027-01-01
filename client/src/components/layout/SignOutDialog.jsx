import { LogOut } from "lucide-react";

import { ConfirmationModal } from "@/components/shared/ConfirmationModal";

// Asks before signing out
export function SignOutDialog({ signOut }) {
  return (
    <ConfirmationModal
      open={signOut.isOpen}
      onOpenChange={signOut.setIsOpen}
      icon={LogOut}
      title="Sign out?"
      description="You will need to log in again to open the portal."
      confirmLabel="Sign out"
      confirmVariant="destructive"
      loading={signOut.isSigningOut}
      onConfirm={signOut.confirmSignOut}
    />
  );
}
