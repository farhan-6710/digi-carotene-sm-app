import { useEffect, useState } from "react";

/** Confirm-modal open state that resets whenever its parent dialog closes. */
export function useDialogConfirm(dialogOpen: boolean) {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  useEffect(() => {
    if (!dialogOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset when the parent dialog closes
      setIsConfirmOpen(false);
    }
  }, [dialogOpen]);

  return { isConfirmOpen, setIsConfirmOpen };
}
