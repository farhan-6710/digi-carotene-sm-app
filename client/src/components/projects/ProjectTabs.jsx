import { CalendarDays, ListTodo, MessageCircle } from "lucide-react";
import { useLocation } from "react-router";

import { ProjectChatSection } from "@/components/chat/ProjectChatSection";
import { TabFadeIn } from "@/components/shared/TabFadeIn";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { useAuth } from "@/hooks/auth/useAuth";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { getLinkedMessageId } from "@/utils/chat/chatLink";
import { canUseProjectChat } from "@/utils/chat/projectChatAccess";

// The posts, tasks and chat of a social media project, one at a time. The open one is in the address (?tab=), and a link
// to a message opens the chat. posts, tasks: what those tabs show, null for a person who may not see them
export function ProjectTabs({ project, teamMembers, posts, tasks }) {
  const { teamMemberId, clientId, teamRole } = useAuth();
  const { hash } = useLocation();

  const tabs = [
    posts && { id: "posts", label: "Posts", icon: CalendarDays },
    tasks && { id: "tasks", label: "Tasks", icon: ListTodo },
    canUseProjectChat({ project, teamMemberId, clientId, teamRole }) && { id: "chat", label: "Chat", icon: MessageCircle },
  ].filter(Boolean);
  const ids = tabs.map(({ id }) => id);
  const firstTab = getLinkedMessageId(hash) && ids.includes("chat") ? "chat" : ids[0];
  const [tab, setTab] = useUrlParam("tab", firstTab, ids);

  return (
    <div className="min-w-0 space-y-3">
      {tabs.length > 1 ? <ViewSwitch label="Parts of the project" items={tabs} value={tab} onChange={setTab} /> : null}
      <TabFadeIn tab={tab}>
        {tab === "posts" ? posts : null}
        {tab === "tasks" ? tasks : null}
        <ProjectChatSection key={project.id} project={project} teamMembers={teamMembers} isShown={tab === "chat"} />
      </TabFadeIn>
    </div>
  );
}
