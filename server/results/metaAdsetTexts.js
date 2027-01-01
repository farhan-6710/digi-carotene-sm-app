// The first names of a list, and how many more there are
function joinNames(items, limit = 5) {
  const names = [...(items ?? [])].map((item) => item.name?.trim()).filter(Boolean);
  if (names.length === 0) return null;
  const more = names.length > limit ? ` +${names.length - limit} more` : "";
  return names.slice(0, limit).join(", ") + more;
}

// "feed_story" becomes "Feed Story"
const titleCase = (value) => value.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());

const joinParts = (parts) => parts.filter(Boolean).join(" · ") || null;

function describeAge(min, max) {
  if (min == null && max == null) return null;
  if (max == null) return `${min}+`;
  if (min == null) return `Up to ${max}`;
  return `${min}–${max}`;
}

function describeLocation(places) {
  return joinParts([places?.countries?.join(", "), joinNames(places?.cities), joinNames(places?.regions)]);
}

// The interests, jobs and so on, each name once
function describeDetailedTargeting(specs) {
  const entries = (specs ?? []).flatMap((spec) => Object.values(spec).filter(Array.isArray).flat());
  const names = new Set(entries.map((entry) => entry.name?.trim()));
  return joinNames([...names].map((name) => ({ name })), 8);
}

// Without chosen placements, Meta picks them itself and sends none
function describePlacements({ publisher_platforms, facebook_positions, instagram_positions }) {
  return joinParts([
    publisher_platforms?.map(titleCase).join(", "),
    facebook_positions?.length ? `Facebook: ${facebook_positions.map(titleCase).join(", ")}` : null,
    instagram_positions?.length ? `Instagram: ${instagram_positions.map(titleCase).join(", ")}` : null,
  ]);
}

// Who an ad set is shown to and where, as short texts. The names are those of the database columns
export function describeAdset(adset) {
  const targeting = adset.targeting;
  const goal = adset.optimization_goal?.trim();

  return {
    performance_goal: goal ? titleCase(goal) : null,
    location_summary: describeLocation(targeting?.geo_locations),
    age_summary: describeAge(targeting?.age_min, targeting?.age_max),
    custom_targeting_summary: joinNames(targeting?.custom_audiences, 8),
    detailed_targeting_summary: describeDetailedTargeting(targeting?.flexible_spec),
    placements_summary: describePlacements(targeting ?? {}),
  };
}
