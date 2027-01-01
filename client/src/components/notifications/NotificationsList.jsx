import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCheck } from "lucide-react";

import { NotificationRow } from "@/components/notifications/NotificationRow";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { FadeInOnChange } from "@/components/shared/FadeInOnChange";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { Button } from "@/components/ui/button";
import { CLIENT_NOTIFICATION_TAB_IDS, NOTIFICATION_TABS } from "@/constants/notifications/notificationTypes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermission } from "@/hooks/shared/usePermission";
import { fetchNotifications, markAllNotificationsRead } from "@/services/notifications/notificationsService";
import { countUnread, filterByTab, groupByDay } from "@/utils/notifications/notificationList";
import { showToast } from "@/utils/shared/showToast";

const NONE = [];

// What is new for this team member or client, by day
export function NotificationsList() {
  const queryClient = useQueryClient();
  const { isClient } = useAuth();
  const { can } = usePermission();
  const [tab, setTab] = useState("all");

  // Fetch the notifications, and again when the person comes back: there may have been no live connection
  const query = useQuery({
    queryKey: QUERY_KEYS.NOTIFICATIONS_LIST,
    queryFn: fetchNotifications,
    refetchOnWindowFocus: true,
  });
  const notifications = query.data ?? NONE;

  // Mark all as read, then load the list and the number on the bell again
  const readAllMutation = useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.NOTIFICATIONS }),
    onError: (error) => showToast("error", error.message),
  });

  // Each tab with its number of unread ones. In the team, plans and leads are only for those who may see them
  const isShown = ({ id, needs }) => (isClient ? CLIENT_NOTIFICATION_TAB_IDS.includes(id) : !needs || can(needs));
  const tabs = NOTIFICATION_TABS.filter(isShown).map((item) => ({
    ...item,
    count: countUnread(filterByTab(notifications, item.id)) || undefined,
  }));
  const days = groupByDay(filterByTab(notifications, tab), new Date());

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ViewSwitch label="Notification type" items={tabs} value={tab} onChange={setTab} />
        <Button
          type="button"
          variant="outline"
          disabled={countUnread(notifications) === 0 || readAllMutation.isPending}
          onClick={() => readAllMutation.mutate()}
        >
          {readAllMutation.isPending ? <LoadingSpinner size="sm" className="text-current" /> : <CheckCheck aria-hidden="true" />}
          Mark all as read
        </Button>
      </div>
      {query.isError ? <ErrorBanner message={query.error.message} onRetry={() => void query.refetch()} /> : null}
      {query.isPending ? (
        <div className="card-surface px-4 sm:px-5">
          <RowsSkeleton rows={5} />
        </div>
      ) : null}
      <FadeInOnChange tab={tab} className="space-y-4">
        {query.data && days.length === 0 ? (
          <div className="card-surface">
            <EmptyState picture="all-caught-up" message="Nothing new here. You are all caught up." />
          </div>
        ) : null}
        {days.map(({ label, rows }) => (
          <section key={label} aria-label={label} className="space-y-2">
            <h2 className="section-title">{label}</h2>
            <ul className="divide-y overflow-hidden card-surface">
              {rows.map((notification) => (
                <NotificationRow key={notification.id} notification={notification} />
              ))}
            </ul>
          </section>
        ))}
      </FadeInOnChange>
    </div>
  );
}
