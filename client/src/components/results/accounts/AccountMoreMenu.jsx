import { useState } from "react";
import { ChartColumn, Pencil, RefreshCw, Trash2 } from "lucide-react";

import { DeleteAdAccountDialog } from "@/components/results/accounts/DeleteAdAccountDialog";
import { DeleteOrganicAccountDialog } from "@/components/results/accounts/DeleteOrganicAccountDialog";
import { MoreMenu } from "@/components/shared/MoreMenu";
import { GROWTH_AD_ACCOUNT_PARAM, GROWTH_ORGANIC_ACCOUNT_PARAM } from "@/constants/results/shared/accountUrlParams";
import { ADS_PATH, SOCIAL_MEDIA_PATH } from "@/constants/routes/socialMediaRoutes";

// The last actions of one connected account: its results, new numbers, and with onEdit edit and remove. row: see toAccountRows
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
      <MoreMenu
        rowName={name}
        actions={[
          { label: "Show results", name: `Show results of ${name}`, Icon: ChartColumn, to: resultsPath },
          platform === "facebook" ? null : { label: "Update numbers", Icon: RefreshCw, onSelect: onUpdateNumbers },
          onEdit ? { label: "Edit", Icon: Pencil, onSelect: onEdit } : null,
          onEdit ? { label: "Remove", Icon: Trash2, onSelect: () => setIsDeleteOpen(true), isDelete: true } : null,
        ]}
      />

      <DeleteDialog account={account} open={isDeleteOpen} onOpenChange={setIsDeleteOpen} />
    </>
  );
}
