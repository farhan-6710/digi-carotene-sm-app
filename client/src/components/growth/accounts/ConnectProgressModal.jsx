import { GrowthRefetchModal } from "@/components/growth/shared/GrowthRefetchModal";

// The progress window while a new account is connected. `modalProps` comes from useSyncProgress
export function ConnectProgressModal({ modalProps, footnote }) {
  return <GrowthRefetchModal {...modalProps} footnote={footnote} title="Connecting the account" />;
}
