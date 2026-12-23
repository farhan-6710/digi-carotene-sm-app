import { ConfirmationModal } from "@/components/shared/ConfirmationModal";

// Asks before signing out
export function SignOutConfirmationModal({ signOut }) {
  return (
    <ConfirmationModal
      open={signOut.isOpen}
      onOpenChange={signOut.setIsOpen}
      title="Sign out?"
      description="You will need to log in again to access your dashboard or client portal."
      confirmLabel="Sign out"
      confirmVariant="destructive"
      loading={signOut.isSigningOut}
      onConfirm={signOut.confirmSignOut}
    />
  );
}
