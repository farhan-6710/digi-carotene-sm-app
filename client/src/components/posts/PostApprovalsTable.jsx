import { POST_APPROVALS_TABLE } from "@/constants/posts/postApprovalsTable";
import { PostApprovalsTableRow } from "@/components/posts/PostApprovalsTableRow";
import { DataTable } from "@/components/shared/DataTable";

// The backdated posts that wait for an approval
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
      title={POST_APPROVALS_TABLE.title}
      description={POST_APPROVALS_TABLE.description}
      gridClass={POST_APPROVALS_TABLE.gridClass}
      columns={POST_APPROVALS_TABLE.columns}
      emptyMessage={POST_APPROVALS_TABLE.emptyMessage}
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
