import { Zap } from "lucide-react";
import { useState } from "react";

import { QUICK_ADD_OPEN_EVENT } from "@/features/tasks-management/constants/taskEvents";
import type { QuickAddOpenDetail, TasksQuickAddBarProps } from "@/features/tasks-management/types/quickAdd";
import { Input } from "@/shared/ui/input";

/** Compact line in the All tasks header. Enter opens Quick add with the phrase, and the project if one is filtered. */
export function TasksQuickAddBar({ projectKey }: TasksQuickAddBarProps) {
  const [text, setText] = useState("");

  const open = () => {
    const detail: QuickAddOpenDetail = { text: text.trim(), projectKey };
    window.dispatchEvent(new CustomEvent(QUICK_ADD_OPEN_EVENT, { detail }));
    setText("");
  };

  return (
    <div className="relative w-full sm:w-72">
      <Zap className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
      <Input
        aria-label="Quick add a task"
        title="Type a task like: Menu design @Sriram fri 5pm !high, then press Enter"
        value={text}
        placeholder="Quick add: Menu design @Sriram fri…"
        className="h-9 pl-8"
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => event.key === "Enter" && text.trim() && open()}
      />
    </div>
  );
}
