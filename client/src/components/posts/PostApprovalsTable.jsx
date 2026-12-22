import { postApprovalsDirectoryConfig } from "@/constants/posts/postApprovals";
import { PostApprovalsTableRow } from "@/components/posts/PostApprovalsTableRow";
import { DataTable } from "@/components/shared/DataTable";

export function PostApprovalsTable({
  requests,
  isLoading,
  isReviewingId,
  dismissingId = null,
  notificationIdByRequestId = {},
  onApprove,
  onReject,
  onDismiss,
}) {
  return (
    <DataTable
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
    </DataTable>
  );
}
