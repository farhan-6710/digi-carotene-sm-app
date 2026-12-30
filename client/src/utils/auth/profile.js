export function hasTeamPortalAccess(profile) {
  return profile?.role === "team" && profile.team_member_id !== null;
}

export function hasClientPortalAccess(profile) {
  return profile?.role === "client" && profile.client_id !== null;
}

// True for someone who has no portal yet, so they stay on /user-portal
export function isPendingAccess(profile) {
  return !hasTeamPortalAccess(profile) && !hasClientPortalAccess(profile);
}
