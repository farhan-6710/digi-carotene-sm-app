import { Button } from "@/components/ui/button";
import { CHAT_TABS } from "@/constants/chat/chatTabs";
import { cn } from "@/lib/utils";

// The tabs at the bottom of the chat window, with the number of mentions
export function ChatTabs({ activeTab, onTabChange, mentionCount }) {
  return (
    <nav className="flex shrink-0 gap-1 border-t border-border/60 bg-card p-2" aria-label="Chat sections">
      {CHAT_TABS.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <Button
            key={tab.id}
            type="button"
            size="sm"
            variant={isActive ? "default" : "ghost"}
            className={cn("relative h-9 flex-1 rounded-xl text-xs", !isActive && "text-muted-foreground")}
            aria-pressed={isActive}
            onClick={() => onTabChange(tab.id)}
          >
            {tab.label}
            {tab.id === "mentions" && mentionCount > 0 ? (
              <span className="absolute -right-0.5 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-destructive-foreground">
                {mentionCount > 9 ? "9+" : mentionCount}
              </span>
            ) : null}
          </Button>
        );
      })}
    </nav>
  );
}
