import { UpdateNumbersModal } from "@/components/results/shared/UpdateNumbersModal";

// The progress window while a new account is connected. `modalProps` comes from useSyncProgress
export function ConnectProgressModal({ modalProps, footnote }) {
  return <UpdateNumbersModal {...modalProps} footnote={footnote} title="Connecting the account" />;
}
