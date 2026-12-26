import { useState } from "react";
import { History, MoreHorizontal, Pencil, Trash2 } from "lucide-react";

import { ClientHistorySheet } from "@/components/clients/ClientHistorySheet";
import { DeleteClientDialog } from "@/components/clients/DeleteClientDialog";
import { PermissionButton } from "@/components/shared/PermissionButton";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { usePermission } from "@/hooks/shared/usePermission";

// The Edit button of the client page, and the "More" menu with History and Delete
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
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="outline">
            <MoreHorizontal aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">More</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onSelect={() => setIsHistoryOpen(true)}>
            <History className="size-4" aria-hidden="true" />
            History
          </DropdownMenuItem>
          {can("clients.delete", client) ? (
            <DropdownMenuItem className="text-destructive" onSelect={() => setIsDeleteOpen(true)}>
              <Trash2 className="size-4" aria-hidden="true" />
              Delete client
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>

      <ClientHistorySheet clientId={client.id} open={isHistoryOpen} onOpenChange={setIsHistoryOpen} />
      <DeleteClientDialog client={client} open={isDeleteOpen} onOpenChange={setIsDeleteOpen} onDeleted={onDeleted} />
    </>
  );
}
