import { GrowthRefetchModal } from "@/components/growth/shared/GrowthRefetchModal";

// The progress window while a new account is connected. `modalProps` comes from useSyncProgress
export function ConnectProgressModal({ modalProps, footnote }) {
  return (
    <GrowthRefetchModal
      {...modalProps}
      footnote={footnote}
      title="Connecting the account"
      description="The numbers of the last 90 days are loaded. This can take a few minutes. Keep this tab open."
    />
  );
}
