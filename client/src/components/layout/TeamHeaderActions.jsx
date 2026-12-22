import { ChatHeaderButton } from "@/components/chat/ChatHeaderButton";
import { TeamNotificationsHeaderButton } from "@/components/notifications/TeamNotificationsHeaderButton";
import { TeamTodosHeaderButton } from "@/components/dashboard/TeamTodosHeaderButton";

/** Team portal header actions: to-dos + chat + notifications. */
export function TeamHeaderActions() {
  return (
    <div className="flex items-center gap-2">
      <TeamTodosHeaderButton />
      <ChatHeaderButton />
      <TeamNotificationsHeaderButton />
    </div>
  );
}
