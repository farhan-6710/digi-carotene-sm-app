import type { PostApprovalRequest } from "@/features/post-approvals/types/types";

export type PostApprovalsTableProps = {
  requests: PostApprovalRequest[];
  isLoading: boolean;
  isReviewingId: string | null;
  dismissingId?: string | null;
  notificationIdByRequestId?: Record<string, string>;
  onApprove: (requestId: string) => void;
  onReject: (requestId: string) => void;
  onDismiss?: (requestId: string) => void;
};

export type PostApprovalRejectDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  request: PostApprovalRequest | null;
  isSubmitting: boolean;
  onConfirm: (reason: string) => void;
};

export type PostApprovalsTableRowProps = {
  request: PostApprovalRequest;
  isReviewing: boolean;
  isDismissing: boolean;
  showDismiss: boolean;
  onApprove: (requestId: string) => void;
  onReject: (requestId: string) => void;
  onDismiss?: (requestId: string) => void;
};
