import { teamMemberRoleLabel } from "@/constants/team/teamMemberRoles";
import { AccountDetailsCard } from "@/components/account/AccountDetailsCard";
import {
  getUserAuthProvider,
  getUserEmail,
  getUserJoinedDate,
} from "@/utils/auth/authUserDisplay";

// The "Professional details" of a team member on their account page
export function TeamAccountDetailsCard({
  user,
  teamAccount,
  teamRole,
}) {
  const details = [
    {
      label: "Team role",
      value: teamRole ? teamMemberRoleLabel(teamRole) : "Not assigned",
    },
    { label: "Department", value: teamAccount.department },
    { label: "Email", value: getUserEmail(user) },
    { label: "Phone", value: teamAccount.phone },
    { label: "Certification", value: teamAccount.licenseNumber },
    { label: "Joined", value: getUserJoinedDate(user) },
    { label: "Sign-in method", value: getUserAuthProvider(user) },
    { label: "Location", value: teamAccount.location },
  ];

  return (
    <AccountDetailsCard title="Professional details" details={details} />
  );
}
