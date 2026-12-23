import { LogOut, Moon, Settings, Sun, User } from "lucide-react";
import { Link } from "react-router";

import { PersonAvatar } from "@/components/shared/PersonAvatar";
import { useAuth } from "@/hooks/auth/useAuth";
import { SignOutDialog } from "@/components/layout/SignOutDialog";
import { useSignOutConfirm } from "@/hooks/auth/useSignOutConfirm";
import { useTheme } from "@/providers/themeContext";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  getUserAvatarUrl,
  getUserDisplayName,
} from "@/utils/auth/authUserDisplay";

// The picture in the header with the menu behind it: account, settings, light or dark, and sign out
export function HeaderAccountMenu({
  accountPath,
  settingsPath,
}) {
  const { user } = useAuth();
  const signOut = useSignOutConfirm();
  const { isDarkMode, setDarkMode } = useTheme();
  const ThemeIcon = isDarkMode ? Sun : Moon;

  const displayName = getUserDisplayName(user);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="ghost" size="icon" aria-label={`Account menu for ${displayName}`} className="rounded-full">
            <PersonAvatar name={displayName} src={getUserAvatarUrl(user)} />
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

          <DropdownMenuItem onSelect={() => setDarkMode(!isDarkMode)} className="flex items-center gap-2">
            <ThemeIcon className="size-4" />
            {isDarkMode ? "Light theme" : "Dark theme"}
          </DropdownMenuItem>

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
