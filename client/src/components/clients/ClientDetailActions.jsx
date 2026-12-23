import { useState } from "react";
import { History, Mail, MoreHorizontal, Pencil } from "lucide-react";

import { InviteClientDialog } from "@/components/clients/InviteClientDialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// The Edit button of the client page, and a menu with the portal invite and History
export function ClientDetailActions({ client, canEdit, onEdit, onOpenHistory }) {
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const canInvite = canEdit && client.is_active && client.email;

  return (
    <div className="flex items-center gap-2">
      {canEdit ? (
        <Button type="button" onClick={onEdit}>
          <Pencil />
          Edit Client
        </Button>
      ) : null}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="outline" size="icon" aria-label="More actions">
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {canInvite ? (
            <DropdownMenuItem onSelect={() => setIsInviteOpen(true)}>
              <Mail />
              Invite to portal
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuItem onSelect={onOpenHistory}>
            <History />
            History
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <InviteClientDialog client={client} open={isInviteOpen} onOpenChange={setIsInviteOpen} />
    </div>
  );
}
