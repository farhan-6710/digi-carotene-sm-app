import { UpdateNumbersDialog } from "@/components/results/shared/UpdateNumbersDialog";

// The progress window while a new account is connected. `dialogProps` comes from useSyncProgress
export function ConnectProgressDialog({ dialogProps, footnote }) {
  return <UpdateNumbersDialog {...dialogProps} footnote={footnote} title="Connecting the account" />;
}
