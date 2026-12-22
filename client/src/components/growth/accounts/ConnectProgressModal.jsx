import { GrowthRefetchModal } from "@/components/growth/shared/GrowthRefetchModal";

// The progress window while a new account is connected. `progress` comes from useBackfillModal
export function ConnectProgressModal({ progress }) {
  return (
    <GrowthRefetchModal
      open={progress.open}
      percent={progress.percent}
      label={progress.label}
      onCancel={progress.cancel}
      footnote={progress.footnote}
      title="Connecting account data"
      description="Pulling the last 90 days and saving this account. This can take a few minutes — please keep this tab open."
      cancelLabel="Cancel sync"
    />
  );
}
