import { StatusLabel } from "@/components/shared/StatusLabel";

// The status of a campaign, ad set or ad
export function AdStatusLabel({ status }) {
  return <StatusLabel label={status} isOn={status === "Active"} />;
}
