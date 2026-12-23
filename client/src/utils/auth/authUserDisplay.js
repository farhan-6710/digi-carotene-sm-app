export function getUserDisplayName(user) {
  if (!user) {
    return "Guest";
  }

  const metadata = user.user_metadata;

  return (
    metadata.full_name ??
    metadata.name ??
    metadata.user_name ??
    user.email?.split("@")[0] ??
    "User"
  );
}

export function getUserEmail(user) {
  return user?.email ?? "Not provided";
}

export function getUserAvatarUrl(user) {
  if (!user) {
    return null;
  }

  const metadata = user.user_metadata;

  return (
    metadata.avatar_url ??
    metadata.picture ??
    null
  );
}
