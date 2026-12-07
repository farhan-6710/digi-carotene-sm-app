import { ConfirmationModal } from "@/shared/components/ConfirmationModal";
import type { SignOutConfirmationModalProps } from "@/shared/types/account";

export function SignOutConfirmationModal({ signOut }: SignOutConfirmationModalProps) {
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
