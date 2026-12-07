import {
  teamMemberRoleBadgeClass,
  teamMemberRoleLabel,
} from "@/features/team-management/constants/teamMemberRoles";
import { SignOutConfirmationModal } from "@/shared/components/SignOutConfirmationModal";
import { Button } from "@/shared/ui/button";
import { useSignOutConfirm } from "@/shared/hooks/useSignOutConfirm";
import { cn } from "@/shared/lib/utils";
import {
  getUserAvatarUrl,
  getUserDisplayName,
  getUserEmail,
  getUserInitials,
} from "@/shared/utils/authUserDisplay";
import type { AccountHeaderProps } from "@/shared/types/account";
import { LogOut } from "lucide-react";

export function AccountHeader({
  user,
  roleLabel,
  bio,
  teamRole,
}: AccountHeaderProps) {
  const signOut = useSignOutConfirm();

  const displayName = getUserDisplayName(user);
  const initials = getUserInitials(user);
  const email = getUserEmail(user);
  const avatarUrl = getUserAvatarUrl(user);

  return (
    <>
      <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
          <div className="flex min-w-0 items-start gap-4">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={displayName}
                className="size-14 shrink-0 rounded-2xl border border-border object-cover sm:size-16"
              />
            ) : (
              <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-xl font-semibold text-primary sm:size-16 sm:text-2xl">
                {initials}
              </div>
            )}

            <div className="min-w-0 flex-1 space-y-1 sm:space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold tracking-tight sm:text-xl">
                  {displayName}
                </h2>
                {teamRole !== undefined ? (
                  teamRole ? (
                    <span
                      className={cn(
                        "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold",
                        teamMemberRoleBadgeClass(teamRole),
                      )}
                    >
                      {teamMemberRoleLabel(teamRole)}
                    </span>
                  ) : (
                    <span className="text-xs font-medium text-muted-foreground">
                      Team role not assigned
                    </span>
                  )
                ) : null}
              </div>
              <p className="text-sm text-muted-foreground">{roleLabel}</p>
              <p className="break-all text-sm text-muted-foreground sm:break-normal">
                {email}
              </p>
              {bio ? (
                <p className="hidden max-w-2xl text-sm leading-relaxed text-muted-foreground sm:block sm:pt-1">
                  {bio}
                </p>
              ) : null}
            </div>
          </div>

          {bio ? (
            <p className="text-sm leading-relaxed text-muted-foreground sm:hidden">
              {bio}
            </p>
          ) : null}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => signOut.setIsOpen(true)}
            disabled={signOut.isSigningOut}
            className="w-full shrink-0 sm:ml-auto sm:w-auto sm:self-start"
          >
            <LogOut aria-hidden="true" />
            Sign out
          </Button>
        </div>
      </div>

      <SignOutConfirmationModal signOut={signOut} />
    </>
  );
}
