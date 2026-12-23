import { DetailsCard } from "@/components/clients/DetailsCard";
import { formatClientDate } from "@/utils/clients/clientAccountUtils";

const LINK_CLASS = "text-primary hover:underline";

// How to reach a team member, and since when they are on the team
export function TeamMemberDetailsCard({ member }) {
  const email = (
    <a href={`mailto:${member.email}`} className={LINK_CLASS}>
      {member.email}
    </a>
  );
  const mobile = member.mobile_number ? (
    <a href={`tel:${member.mobile_number}`} className={LINK_CLASS}>
      {member.mobile_number}
    </a>
  ) : (
    "—"
  );

  return (
    <DetailsCard
      details={[
        { label: "Email", value: email },
        { label: "Mobile number", value: mobile },
        { label: "Added", value: formatClientDate(member.created_at) },
        { label: "Last changed", value: formatClientDate(member.updated_at) },
      ]}
    />
  );
}
