import { Plus } from "lucide-react";

import type { DirectoryTableEmptyProps } from "@/shared/types/directoryEmpty";
import { Button } from "@/shared/ui/button";

/** The empty message, with an "Add …" button when the user can create the first item. */
export function DirectoryTableEmpty({ message, action }: DirectoryTableEmptyProps) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-12 text-center">
      <p className="text-sm text-muted-foreground">{message}</p>
      {action ? (
        <Button type="button" variant="outline" size="sm" onClick={action.onClick}>
          <Plus aria-hidden="true" />
          {action.label}
        </Button>
      ) : null}
    </div>
  );
}
