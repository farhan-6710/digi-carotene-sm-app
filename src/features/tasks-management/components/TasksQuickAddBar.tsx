import { useState } from "react";

import { QUICK_ADD_OPEN_EVENT } from "@/features/tasks-management/constants/taskEvents";
import type { QuickAddOpenDetail, TasksQuickAddBarProps } from "@/features/tasks-management/types/quickAdd";
import { Input } from "@/shared/ui/input";

/** A line above the List and the Board. Enter opens Quick add with the phrase, and the project if one is filtered. */
export function TasksQuickAddBar({ projectKey }: TasksQuickAddBarProps) {
  const [text, setText] = useState("");

  const open = () => {
    const detail: QuickAddOpenDetail = { text: text.trim(), projectKey };
    window.dispatchEvent(new CustomEvent(QUICK_ADD_OPEN_EVENT, { detail }));
    setText("");
  };

  return (
    <Input
      aria-label="Quick add a task"
      value={text}
      placeholder="Quick add: Menu design @Sriram fri 5pm !high, then Enter"
      onChange={(event) => setText(event.target.value)}
      onKeyDown={(event) => event.key === "Enter" && text.trim() && open()}
    />
  );
}
