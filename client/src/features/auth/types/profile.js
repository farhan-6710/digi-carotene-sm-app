function isTeamRole(role) {
  return role === "team";
}

function isClientRole(role) {
  return role === "client";
}

export function hasTeamPortalAccess(profile) {
  return (
    profile !== null &&
    isTeamRole(profile.role) &&
    profile.team_member_id !== null
  );
}

export function hasClientPortalAccess(profile) {
  return (
    profile !== null &&
    isClientRole(profile.role) &&
    profile.client_id !== null
  );
}

/** True when the user should stay on /user-portal until access is granted. */
export function isPendingAccess(profile) {
  if (!profile) {
    return true;
  }

  return !hasTeamPortalAccess(profile) && !hasClientPortalAccess(profile);
}
