import { useQuery } from "@tanstack/react-query";

import { PageLayout } from "@/components/layout/PageLayout";
import { NotificationsList } from "@/components/notifications/NotificationsList";
import { PostApprovalRow } from "@/components/posts/PostApprovalRow";
import { FadeIn } from "@/components/shared/FadeIn";
import { PagedList } from "@/components/shared/PagedList";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePermission } from "@/hooks/shared/usePermission";
import { fetchPostApprovals } from "@/services/posts/postApprovalsService";

// The posts that wait for this member's approval, then the notifications, the newest first
export function NotificationsPage() {
  const canApprovePosts = usePermission().can("posts.approve");

  // Fetch the posts that wait for this member's approval
  const approvals = useQuery({
    queryKey: QUERY_KEYS.POST_APPROVALS_LIST,
    queryFn: fetchPostApprovals,
    enabled: canApprovePosts,
    refetchOnWindowFocus: true,
  });

  return (
    <PageLayout
      heading="Notifications"
      description="See who mentioned you, and what is new in your tasks, plans and leads."
      error={approvals.error?.message}
      onRetry={() => void approvals.refetch()}
    >
      {approvals.data?.length > 0 ? (
        <FadeIn as="section" aria-labelledby="waiting-approvals" className="space-y-3">
          <h2 id="waiting-approvals" className="section-title">
            Waiting for your approval
          </h2>
          <div className="overflow-hidden card-surface">
            <PagedList
              className="divide-y px-4 sm:px-5"
              rows={approvals.data}
              renderRow={(request) => <PostApprovalRow key={request.id} request={request} />}
            />
          </div>
        </FadeIn>
      ) : null}
      <FadeIn>
        <NotificationsList />
      </FadeIn>
    </PageLayout>
  );
}
