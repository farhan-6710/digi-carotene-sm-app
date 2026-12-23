import { useState } from "react";
import { Zap } from "lucide-react";

import { AddTodo } from "@/components/todos/AddTodo";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

// One line to add a to-do, at the top of My to-dos, as on the task pages. Enter saves it for today.
// On a phone it is only a button that opens the line in a popup
export function TodosQuickAddBar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="md:hidden"
        aria-label="Quick add a to-do"
        onClick={() => setIsOpen(true)}
      >
        <Zap aria-hidden="true" />
      </Button>
      <div className="hidden w-72 md:block">
        <AddTodo label="Quick add a to-do" isInHeader />
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Quick add</DialogTitle>
            <DialogDescription>It is due today. You can change that later.</DialogDescription>
          </DialogHeader>
          <AddTodo onAdded={() => setIsOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}
