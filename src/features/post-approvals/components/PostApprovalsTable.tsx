
import { postApprovalsDirectoryConfig } from "@/features/post-approvals/constants/postApprovals";
import type { PostApprovalsTableProps } from "@/features/post-approvals/types/components";
import { PostApprovalsTableRow } from "@/features/post-approvals/components/PostApprovalsTableRow";
import { DirectoryTable } from "@/shared/components/DirectoryTable";

export function PostApprovalsTable({
  requests,
  isLoading,
  isReviewingId,
  dismissingId = null,
  notificationIdByRequestId = {},
  onApprove,
  onReject,
  onDismiss,
}: PostApprovalsTableProps) {
  return (
    <DirectoryTable
      title={postApprovalsDirectoryConfig.title}
      description={postApprovalsDirectoryConfig.description}
      gridClass={postApprovalsDirectoryConfig.gridClass}
      columns={[...postApprovalsDirectoryConfig.columns]}
      emptyMessage={postApprovalsDirectoryConfig.emptyMessage}
      isLoading={isLoading}
      isEmpty={requests.length === 0}
    >
      {requests.map((request) => {
        const notificationId = notificationIdByRequestId[request.id];
        return (
          <PostApprovalsTableRow
            key={request.id}
            request={request}
            isReviewing={isReviewingId === request.id}
            isDismissing={
              notificationId != null && dismissingId === notificationId
            }
            showDismiss={Boolean(onDismiss && notificationId)}
            onApprove={onApprove}
            onReject={onReject}
            onDismiss={onDismiss}
          />
        );
      })}
    </DirectoryTable>
  );
}
