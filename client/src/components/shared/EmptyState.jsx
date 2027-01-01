import { Plus } from "lucide-react";

import { Illustration } from "@/components/shared/Illustration";
import { Button } from "@/components/ui/button";

// The picture and the empty message, with an "Add …" button when the user can create the first item.
export function EmptyState({ picture, message, action }) {
  return (
    <div className="flex flex-col items-center gap-3 px-card py-10 text-center">
      {picture ? <Illustration name={picture} /> : null}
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
