import { useState } from "react";
import { CheckCheck } from "lucide-react";

import { NotificationRow } from "@/components/notifications/NotificationRow";
import { DataTableEmpty } from "@/components/shared/DataTableEmpty";
import { TabFadeIn } from "@/components/shared/TabFadeIn";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { Button } from "@/components/ui/button";
import { NOTIFICATION_TABS } from "@/constants/notifications/notificationTypes";
import { getSampleNotifications } from "@/constants/notifications/sampleNotifications";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { countUnread, filterByTab, groupByDay } from "@/utils/notifications/notificationUtils";

// Mentions, tasks and leads that are new for this member, by day. For now with sample data, which starts again on each visit
export function NotificationsList() {
  const { can } = usePermissions();
  const [tab, setTab] = useState("all");
  const [notifications, setNotifications] = useState(() => {
    const samples = getSampleNotifications(new Date());
    return can("crm.read") ? samples : samples.filter((notification) => notification.type !== "lead_assigned");
  });

  // Each tab with its number of unread ones. Leads are only for those who may see them
  const tabs = NOTIFICATION_TABS.filter(({ id }) => id !== "leads" || can("crm.read")).map((item) => ({
    ...item,
    count: countUnread(filterByTab(notifications, item.id)) || undefined,
  }));
  const days = groupByDay(filterByTab(notifications, tab), new Date());

  // Mark one notification as read, or all of them without an id
  function markAsRead(id) {
    const readAt = new Date().toISOString();
    setNotifications((current) =>
      current.map((item) => (!item.read_at && (!id || item.id === id) ? { ...item, read_at: readAt } : item)),
    );
  }

  return (
    <div className="space-y-4">
      <p className="rounded-xl border border-dashed px-4 py-2.5 text-muted-foreground">
        This is sample data to show the design. Real notifications come later.
      </p>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ViewSwitch label="Kind of notification" items={tabs} value={tab} onChange={setTab} />
        <Button type="button" variant="outline" disabled={countUnread(notifications) === 0} onClick={() => markAsRead()}>
          <CheckCheck aria-hidden="true" /> Mark all as read
        </Button>
      </div>
      <TabFadeIn tab={tab} className="space-y-4">
        {days.length === 0 ? (
          <div className="raised-card">
            <DataTableEmpty picture="all-caught-up" message="Nothing new here. You are all caught up." />
          </div>
        ) : null}
        {days.map(({ label, rows }) => (
          <section key={label} aria-label={label} className="space-y-2">
            <h2 className="section-title">{label}</h2>
            <ul className="divide-y overflow-hidden raised-card">
              {rows.map((notification) => (
                <NotificationRow key={notification.id} notification={notification} onRead={() => markAsRead(notification.id)} />
              ))}
            </ul>
          </section>
        ))}
      </TabFadeIn>
    </div>
  );
}
