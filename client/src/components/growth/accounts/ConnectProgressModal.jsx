import { GrowthRefetchModal } from "@/components/growth/shared/GrowthRefetchModal";

// The progress window while a new account is connected. `modalProps` comes from useSyncProgress
export function ConnectProgressModal({ modalProps, footnote }) {
  return (
    <GrowthRefetchModal
      {...modalProps}
      footnote={footnote}
      title="Connecting account data"
      description="Pulling the last 90 days and saving this account. This can take a few minutes — please keep this tab open."
      cancelLabel="Cancel sync"
    />
  );
}
