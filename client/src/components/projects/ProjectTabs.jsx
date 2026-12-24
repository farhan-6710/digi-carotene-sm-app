import { CalendarDays, ListTodo } from "lucide-react";

import { TabFadeIn } from "@/components/shared/TabFadeIn";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { useUrlParam } from "@/hooks/shared/useUrlParam";

// The posts and tasks of a social media project, one at a time. The open one is in the address (?tab=).
// posts, tasks: what those tabs show, null for a person who may not see them
export function ProjectTabs({ posts, tasks }) {
  const tabs = [
    posts && { id: "posts", label: "Posts", icon: CalendarDays },
    tasks && { id: "tasks", label: "Tasks", icon: ListTodo },
  ].filter(Boolean);
  const ids = tabs.map(({ id }) => id);
  const [tab, setTab] = useUrlParam("tab", ids[0], ids);

  return (
    <div className="min-w-0 space-y-3">
      {tabs.length > 1 ? <ViewSwitch label="Parts of the project" items={tabs} value={tab} onChange={setTab} /> : null}
      <TabFadeIn tab={tab}>
        {tab === "posts" ? posts : null}
        {tab === "tasks" ? tasks : null}
      </TabFadeIn>
    </div>
  );
}
