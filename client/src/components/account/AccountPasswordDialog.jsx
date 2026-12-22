import { AccountPasswordForm } from "@/components/account/AccountPasswordForm";
import { ACCOUNT_PASSWORD_HINT } from "@/constants/account/accountPassword";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// Sets, changes or removes the password for signing in with email
export function AccountPasswordDialog({
  open,
  onOpenChange,
  email,
  isChange,
  canRemove,
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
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
