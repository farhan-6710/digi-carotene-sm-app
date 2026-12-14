import { Link } from "react-router";

import type { DrawerHeaderProps } from "@/features/tasks-management/types/taskDrawer";

export function DrawerHeader({ task, taskKey, pagePath }: DrawerHeaderProps) {
  return (
    <header className="space-y-1 pr-10">
      <p className="text-xs text-muted-foreground">
        {taskKey} ·{" "}
        <Link to={pagePath} className="underline underline-offset-2 hover:text-foreground">
          Open full page
        </Link>
      </p>
      <h2 className="text-lg font-semibold text-foreground">{task.title}</h2>
    </header>
  );
}
