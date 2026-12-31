import { PageLayout } from "@/components/layout/PageLayout";
import { NotificationsList } from "@/components/notifications/NotificationsList";
import { FadeIn } from "@/components/shared/FadeIn";

// What is new for the signed-in client, the newest first
export function ClientNotificationsPage() {
  return (
    <PageLayout heading="Notifications" description="See what needs your approval, and what is new in your shoots and tasks.">
      <FadeIn>
        <NotificationsList />
      </FadeIn>
    </PageLayout>
  );
}
