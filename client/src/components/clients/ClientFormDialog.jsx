import { useState } from "react";

import { ClientForm } from "@/components/clients/ClientForm";
import { DeleteClientDialog } from "@/components/clients/DeleteClientDialog";
import { Dialog, DialogContent } from "@/components/ui/dialog";

// Adds or edits a client. client: null adds a new one
export function ClientFormDialog({ client, open, onOpenChange }) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const close = () => onOpenChange(false);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="flex max-h-[85vh] max-w-lg! flex-col overflow-hidden">
          {/* key: another client starts with a fresh form */}
          <ClientForm
            key={client?.id ?? "new"}
            client={client}
            onClose={close}
            onDelete={() => setIsDeleteOpen(true)}
          />
        </DialogContent>
      </Dialog>

      {client ? (
        <DeleteClientDialog client={client} open={isDeleteOpen} onOpenChange={setIsDeleteOpen} onDeleted={close} />
      ) : null}
    </>
  );
}
