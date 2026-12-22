import { ChatHeaderButton } from "@/components/chat/ChatHeaderButton";
import { WorkHeaderButton } from "@/components/layout/WorkHeaderButton";
import { NotificationsHeaderButton } from "@/components/notifications/NotificationsHeaderButton";

// The team portal's header buttons: work, chat and notifications
export function TeamHeaderActions() {
  return (
    <div className="flex items-center gap-2">
      <WorkHeaderButton />
      <ChatHeaderButton />
      <NotificationsHeaderButton />
    </div>
  );
}
