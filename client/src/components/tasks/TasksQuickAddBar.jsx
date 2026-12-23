import { Zap } from "lucide-react";
import { useState } from "react";

import { QUICK_ADD_OPEN_EVENT } from "@/constants/tasks/quickAdd";
import { Input } from "@/components/ui/input";

// One line to add a task, above the list. Enter opens Quick add with the text, and the project if one is filtered
export function TasksQuickAddBar({ projectKey }) {
  const [text, setText] = useState("");

  const open = () => {
    const detail = { text: text.trim(), projectKey };
    window.dispatchEvent(new CustomEvent(QUICK_ADD_OPEN_EVENT, { detail }));
    setText("");
  };

  return (
    <div className="relative min-w-0 flex-1 md:w-72 md:flex-none">
      <Zap className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
      <Input
        aria-label="Quick add a task"
        title="Type a task like: Menu design @Sriram fri 5pm !high, then press Enter"
        value={text}
        placeholder="Quick add: Menu design fri…"
        className="pl-8"
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => event.key === "Enter" && text.trim() && open()}
      />
    </div>
  );
}
