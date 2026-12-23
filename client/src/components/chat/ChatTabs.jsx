import { useId } from "react";

import { SlidingTabIndicator } from "@/components/shared/SlidingTabIndicator";
import { Button } from "@/components/ui/button";
import { CHAT_TABS } from "@/constants/chat/chatTabs";
import { cn } from "@/lib/utils";

// The tabs at the bottom of the chat window, with the number of mentions
export function ChatTabs({ activeTab, onTabChange, mentionCount }) {
  const indicatorId = useId();

  return (
    <nav className="flex shrink-0 gap-1 border-t border-border/60 bg-card p-2" aria-label="Chat sections">
      {CHAT_TABS.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <Button
            key={tab.id}
            type="button"
            size="sm"
            variant="ghost"
            className={cn(
              "isolate flex-1 text-xs",
              isActive ? "text-primary-foreground hover:bg-transparent" : "text-muted-foreground",
            )}
            aria-pressed={isActive}
            onClick={() => onTabChange(tab.id)}
          >
            {isActive ? <SlidingTabIndicator id={indicatorId} className="raised-button [--face:var(--primary)]" /> : null}
            {tab.label}
            {tab.id === "mentions" && mentionCount > 0 ? (
              <span className="absolute -right-0.5 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full raised-icon [--face:var(--destructive)] px-1 text-xs font-semibold text-destructive-foreground">
                {mentionCount > 9 ? "9+" : mentionCount}
              </span>
            ) : null}
          </Button>
        );
      })}
    </nav>
  );
}
