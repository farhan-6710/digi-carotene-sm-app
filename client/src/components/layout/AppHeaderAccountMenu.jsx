import { ChevronDown, LogOut, Settings, User } from "lucide-react";
import { Link } from "react-router";

import { PersonAvatar } from "@/components/shared/PersonAvatar";
import { SignOutDialog } from "@/components/layout/SignOutDialog";
import { useSignOutConfirm } from "@/hooks/auth/useSignOutConfirm";
import { useSignedInPerson } from "@/hooks/layout/useSignedInPerson";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// The signed-in person in the header with the menu behind it: account, settings and sign out. On a small screen only the picture
export function AppHeaderAccountMenu({ accountPath, settingsPath }) {
  const { name, email, role, picture } = useSignedInPerson();
  const signOut = useSignOutConfirm();

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            aria-label={`Account menu for ${name}`}
            className="gap-2.5 rounded-full p-0 lg:h-auto lg:rounded-md lg:py-1 lg:pr-2 lg:pl-1"
          >
            <PersonAvatar name={name} src={picture} className="size-9" />
            <span className="hidden max-w-36 min-w-0 text-left leading-tight lg:block">
              <span className="block truncate">{name}</span>
              <span className="block truncate text-xs font-normal text-muted-foreground">{role}</span>
            </span>
            <ChevronDown className="hidden text-muted-foreground lg:block" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuLabel className="flex items-center gap-2.5 py-2">
            <PersonAvatar name={name} src={picture} className="size-10" />
            <span className="min-w-0">
              <span className="block truncate text-sm text-foreground">{name}</span>
              <span className="block truncate font-normal">{email}</span>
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
            onSelect={() => signOut.setIsOpen(true)}
            className="flex items-center gap-2 text-destructive focus:text-destructive"
          >
            <LogOut className="size-4" />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <SignOutDialog signOut={signOut} />
    </>
  );
}
