import { useState } from "react";
import { History, Pencil, Trash2 } from "lucide-react";

import { ClientHistorySheet } from "@/components/clients/ClientHistorySheet";
import { DeleteClientDialog } from "@/components/clients/DeleteClientDialog";
import { MoreMenu } from "@/components/shared/MoreMenu";
import { PermissionButton } from "@/components/shared/PermissionButton";
import { usePermission } from "@/hooks/shared/usePermission";

// The Edit button of the client page, and then History and Delete
export function ClientDetailActions({ client, onEdit, onDeleted }) {
  const { can } = usePermission();
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  return (
    <>
      <PermissionButton permission="clients.update" record={client} type="button" variant="outline" onClick={onEdit}>
        <Pencil aria-hidden="true" />
        <span className="sr-only sm:not-sr-only">Edit</span>
      </PermissionButton>
      <MoreMenu
        actions={[
          { label: "History", Icon: History, onSelect: () => setIsHistoryOpen(true) },
          can("clients.delete", client)
            ? { label: "Delete client", Icon: Trash2, onSelect: () => setIsDeleteOpen(true), isDelete: true }
            : null,
        ]}
      />

      <ClientHistorySheet clientId={client.id} open={isHistoryOpen} onOpenChange={setIsHistoryOpen} />
      <DeleteClientDialog client={client} open={isDeleteOpen} onOpenChange={setIsDeleteOpen} onDeleted={onDeleted} />
    </>
  );
}
