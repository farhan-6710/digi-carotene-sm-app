import { Pencil } from "lucide-react";

import { Button } from "@/components/ui/button";
import { stopRowClick } from "@/utils/shared/stopRowClick";

// Pencil button in a clickable table row; does not open the row.
export function RowEditButton({ label, onClick }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      className="text-muted-foreground hover:text-foreground"
      onClick={(event) => {
        stopRowClick(event);
        onClick();
      }}
    >
      <Pencil className="size-3.5" />
      <span className="sr-only">{label}</span>
    </Button>
  );
}
