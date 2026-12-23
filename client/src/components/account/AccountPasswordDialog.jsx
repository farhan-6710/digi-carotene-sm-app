import { useIsMutating } from "@tanstack/react-query";

import { AccountPasswordForm } from "@/components/account/AccountPasswordForm";
import { ACCOUNT_PASSWORD_HINT } from "@/constants/account/accountPassword";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SAVE_FORM } from "@/constants/shared/mutationKeys";

// Sets, changes or removes the password for signing in with email
export function AccountPasswordDialog({
  open,
  onOpenChange,
  email,
  isChange,
  canRemove,
}) {
  // Closing while it saves would hide what happened
  const isSaving = useIsMutating({ mutationKey: SAVE_FORM }) > 0;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isSaving && onOpenChange(isOpen)}>
      <DialogContent className="max-w-md!">
        <DialogHeader>
          <DialogTitle>
            {isChange ? "Change password" : "Set password"}
          </DialogTitle>
          <DialogDescription>
            {ACCOUNT_PASSWORD_HINT}
            {email ? (
              <>
                {" "}
                Your email is{" "}
                <span className="font-medium text-foreground">{email}</span>.
              </>
            ) : null}
          </DialogDescription>
        </DialogHeader>

        <AccountPasswordForm
          isChange={isChange}
          canRemove={canRemove}
          onDone={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
