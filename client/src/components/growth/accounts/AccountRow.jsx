import { AccountMoreMenu } from "@/components/growth/accounts/AccountMoreMenu";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { Button } from "@/components/ui/button";
import {
  ACCOUNT_ICON,
  ACCOUNT_KIND_LABEL,
  ACCOUNT_PROBLEMS,
  ACCOUNTS_GRID_CLASS,
} from "@/constants/growth/accounts/accounts";
import { getAccountDetail, getAccountProblem, getNumbersText } from "@/utils/growth/accounts/accountRows";
import { cn } from "@/lib/utils";

// One connected account: whose it is, whether its numbers are fine, and the button that solves a problem
export function AccountRow({ row, onEdit, onUpdateNumbers }) {
  const { account, name, externalId, platform, clientName } = row;
  const Icon = ACCOUNT_ICON[platform];
  const problemId = getAccountProblem(account);
  const problem = ACCOUNT_PROBLEMS[problemId];
  // Only social media accounts can be switched off
  const isOff = account.is_active === false;

  return (
    <div className={cn("grid items-center gap-4 px-4 py-3 sm:px-5", ACCOUNTS_GRID_CLASS)}>
      <div>
        <div className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-background text-muted-foreground">
            <Icon className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="font-semibold wrap-anywhere">{name}</p>
            <p className="mt-0.5 text-xs font-normal wrap-anywhere text-muted-foreground">
              {[ACCOUNT_KIND_LABEL[platform], externalId, getAccountDetail(account)].filter(Boolean).join(" · ")}
            </p>
          </div>
        </div>
      </div>
      {/* On a phone an account with a problem has a row for each, so its button fits beside the problem */}
      <div className={cn("wrap-anywhere", problem && "max-md:basis-full!", !clientName && "text-muted-foreground")}>{clientName ?? "No client"}</div>
      <div className={cn(problem && "max-md:basis-full!")}>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div className="max-md:min-w-0 max-md:flex-1">
            <StatusLabel
              className="max-md:flex-nowrap"
              label={problem?.label ?? (isOff ? "Not active" : getNumbersText(account))}
              isOn={!isOff}
              needsYou={Boolean(problem)}
            />
            {problem ? (
              <p className="mt-0.5 text-xs text-muted-foreground">
                {problem.hint ?? getNumbersText(account)}
              </p>
            ) : null}
          </div>
          {problem ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={problemId === "no-client" ? onEdit : onUpdateNumbers}
            >
              {problem.button}
            </Button>
          ) : null}
        </div>
      </div>
      <div className="flex justify-end">
        <AccountMoreMenu row={row} onEdit={onEdit} onUpdateNumbers={onUpdateNumbers} />
      </div>
    </div>
  );
}
