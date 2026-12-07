import { Pencil } from "lucide-react";

import type { DirectoryRowEditButtonProps } from "@/shared/types/directory";
import { Button } from "@/shared/ui/button";
import { stopDirectoryRowNav } from "@/shared/utils/directoryTableRow";

/** Pencil button in a clickable directory row; does not open the row. */
export function DirectoryRowEditButton({ label, onClick }: DirectoryRowEditButtonProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="size-8 rounded-lg text-muted-foreground hover:text-foreground"
      onClick={(event) => {
        stopDirectoryRowNav(event);
        onClick();
      }}
    >
      <Pencil className="size-3.5" />
      <span className="sr-only">{label}</span>
    </Button>
  );
}
