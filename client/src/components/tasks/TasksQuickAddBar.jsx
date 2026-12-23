import { Zap } from "lucide-react";
import { useState } from "react";

import { QUICK_ADD_OPEN_EVENT } from "@/constants/tasks/quickAdd";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// One line to add a task, at the top of the page. Enter opens Quick add with the text, and the project if one is
// filtered. On a phone it is only a button that opens Quick add
export function TasksQuickAddBar({ projectKey }) {
  const [text, setText] = useState("");

  const open = () => {
    const detail = { text: text.trim(), projectKey };
    window.dispatchEvent(new CustomEvent(QUICK_ADD_OPEN_EVENT, { detail }));
    setText("");
  };

  return (
    <>
      <Button type="button" variant="outline" size="icon" className="md:hidden" aria-label="Quick add a task" onClick={open}>
        <Zap aria-hidden="true" />
      </Button>
      <div className="relative hidden w-72 md:block">
        <Zap className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input
          aria-label="Quick add a task"
          title="Type a task like: Menu design @Sriram fri 5pm !high, then press Enter"
          value={text}
          placeholder="Quick add a task"
          className="pl-8"
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => event.key === "Enter" && text.trim() && open()}
        />
      </div>
    </>
  );
}
