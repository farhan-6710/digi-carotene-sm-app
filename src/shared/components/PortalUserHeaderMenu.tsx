import { LogOut, Settings, User } from "lucide-react";
import { Link } from "react-router";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { SignOutConfirmationModal } from "@/shared/components/SignOutConfirmationModal";
import { useSignOutConfirm } from "@/shared/hooks/useSignOutConfirm";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import {
  getUserAvatarUrl,
  getUserDisplayName,
  getUserInitials,
} from "@/shared/utils/authUserDisplay";
import type { PortalUserHeaderMenuProps } from "@/shared/types/shell";

export function PortalUserHeaderMenu({
  accountPath,
  settingsPath,
}: PortalUserHeaderMenuProps) {
  const { user } = useAuth();
  const signOut = useSignOutConfirm();

  const displayName = getUserDisplayName(user);
  const initials = getUserInitials(user);
  const avatarUrl = getUserAvatarUrl(user);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="secondary"
            aria-label={`Account menu for ${displayName}`}
            className={cn(
              "size-9 overflow-hidden rounded-full border border-border p-0",
              avatarUrl && "bg-transparent",
            )}
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={displayName}
                className="size-full object-cover"
              />
            ) : (
              <span className="flex size-full items-center justify-center bg-primary/10 text-sm font-semibold text-primary">
                {initials}
              </span>
            )}
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel className="truncate font-normal">
            <span className="block truncate font-medium text-foreground">
              {displayName}
            </span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />

          <DropdownMenuItem asChild>
            <Link to={accountPath} className="flex items-center gap-2">
              <User className="size-4" />
              Account
            </Link>
          </DropdownMenuItem>

          {settingsPath ? (
            <DropdownMenuItem asChild>
              <Link to={settingsPath} className="flex items-center gap-2">
                <Settings className="size-4" />
                Settings
              </Link>
            </DropdownMenuItem>
          ) : null}

          <DropdownMenuSeparator />
          <DropdownMenuItem
            onSelect={(event) => {
              event.preventDefault();
              signOut.setIsOpen(true);
            }}
            className="flex items-center gap-2 text-destructive focus:text-destructive"
          >
            <LogOut className="size-4" />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <SignOutConfirmationModal signOut={signOut} />
    </>
  );
}
