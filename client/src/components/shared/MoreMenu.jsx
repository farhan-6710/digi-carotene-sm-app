import { Ellipsis } from "lucide-react";
import { Link } from "react-router";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

// The last actions of a record: nothing without an action, one action as its own button, two or more in a "More" menu.
// actions: { label, name, Icon, onSelect or to, isDelete }, or null for an action that is not there. name: the full name
// for a screen reader when the action is a button, such as "Edit the shoot of Asha".
// rowName: in a row of a list, such as "the shoot of Asha". The button is then only an icon.
// isBusy: an action of the menu is still running
export function MoreMenu({ actions, rowName, isBusy = false }) {
  const shownActions = actions.filter(Boolean);
  if (shownActions.length === 0) return null;

  const buttonStyle = rowName
    ? { variant: "ghost", size: "icon-sm", className: "text-muted-foreground hover:text-foreground" }
    : { variant: "outline" };

  if (shownActions.length === 1) {
    const [{ label, name = label, Icon, onSelect, to, isDelete }] = shownActions;
    const content = (
      <>
        <Icon aria-hidden="true" />
        {rowName ? null : <span className="sr-only sm:not-sr-only">{isDelete ? "Delete" : label}</span>}
      </>
    );
    return (
      <Button
        {...buttonStyle}
        asChild={Boolean(to)}
        type={to ? undefined : "button"}
        className={isDelete ? "text-destructive" : buttonStyle.className}
        aria-label={name}
        onClick={onSelect}
      >
        {to ? <Link to={to}>{content}</Link> : content}
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" {...buttonStyle} aria-label={rowName ? `More for ${rowName}` : undefined} aria-busy={isBusy} disabled={isBusy}>
          {isBusy ? <LoadingSpinner size="sm" /> : <Ellipsis aria-hidden="true" />}
          {rowName ? null : <span className="sr-only sm:not-sr-only">More</span>}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="min-w-52">
        {shownActions.map(({ label, Icon, onSelect, to, isDelete }) => (
          <DropdownMenuItem key={label} asChild={Boolean(to)} className={isDelete ? "text-destructive" : undefined} onSelect={onSelect}>
            {to ? (
              <Link to={to}>
                <Icon aria-hidden="true" /> {label}
              </Link>
            ) : (
              <>
                <Icon aria-hidden="true" /> {label}
              </>
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
