import { useState } from "react";
import { ChartColumn, Ellipsis, Pencil, RefreshCw, Trash2 } from "lucide-react";
import { Link } from "react-router";

import { DeleteAdAccountDialog } from "@/components/growth/accounts/DeleteAdAccountDialog";
import { DeleteOrganicAccountDialog } from "@/components/growth/accounts/DeleteOrganicAccountDialog";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { GROWTH_AD_ACCOUNT_PARAM, GROWTH_ORGANIC_ACCOUNT_PARAM } from "@/constants/growth/shared/growthUrlParams";
import { ADS_PATH, SOCIAL_MEDIA_PATH } from "@/constants/routes/socialMediaRoutes";

// "More" of one connected account: its results, new numbers, and with onEdit edit and remove. row: see toAccountRows
export function AccountMoreMenu({ row, onEdit, onUpdateNumbers }) {
  const { kind, account, name, platform } = row;
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const isAds = kind === "ads";
  const resultsPath = isAds
    ? `${ADS_PATH}?${GROWTH_AD_ACCOUNT_PARAM}=${account.id}`
    : `${SOCIAL_MEDIA_PATH}?${GROWTH_ORGANIC_ACCOUNT_PARAM}=${account.id}`;
  const DeleteDialog = isAds ? DeleteAdAccountDialog : DeleteOrganicAccountDialog;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="ghost" size="icon-sm" aria-label={`More for ${name}`}>
            <Ellipsis aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuItem asChild>
            <Link to={resultsPath}>
              <ChartColumn className="size-4" aria-hidden="true" /> Show results
            </Link>
          </DropdownMenuItem>
          {platform === "facebook" ? null : (
            <DropdownMenuItem onSelect={onUpdateNumbers}>
              <RefreshCw className="size-4" aria-hidden="true" /> Update numbers
            </DropdownMenuItem>
          )}
          {onEdit ? (
            <>
              <DropdownMenuItem onSelect={onEdit}>
                <Pencil className="size-4" aria-hidden="true" /> Edit
              </DropdownMenuItem>
              <DropdownMenuItem className="text-destructive" onSelect={() => setIsDeleteOpen(true)}>
                <Trash2 className="size-4" aria-hidden="true" /> Remove
              </DropdownMenuItem>
            </>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>

      <DeleteDialog account={account} open={isDeleteOpen} onOpenChange={setIsDeleteOpen} />
    </>
  );
}
