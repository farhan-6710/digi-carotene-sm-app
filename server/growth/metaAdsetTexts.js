// The first names of a list, and how many more there are
function joinNames(items, limit = 5) {
  if (!items?.length) return null;
  const names = items
    .map((item) => item.name?.trim())
    .filter((name) => Boolean(name));
  if (names.length === 0) return null;
  const shown = names.slice(0, limit);
  const suffix = names.length > limit ? ` +${names.length - limit} more` : "";
  return shown.join(", ") + suffix;
}

function titleCase(value) {
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatPerformanceGoal(goal) {
  if (!goal?.trim()) return null;
  return titleCase(goal.trim());
}

function parseLocationSummary(targeting) {
  const geo = targeting?.geo_locations;
  if (!geo) return null;

  const parts = [];
  if (geo.countries?.length) {
    parts.push(geo.countries.join(", "));
  }
  const cityNames = joinNames(geo.cities);
  if (cityNames) parts.push(cityNames);
  const regionNames = joinNames(geo.regions);
  if (regionNames) parts.push(regionNames);

  return parts.length > 0 ? parts.join(" · ") : null;
}

function parseAgeSummary(targeting) {
  const min = targeting?.age_min;
  const max = targeting?.age_max;
  if (min == null && max == null) return null;
  if (min != null && max != null) return `${min}–${max}`;
  if (min != null) return `${min}+`;
  return `Up to ${max}`;
}

function parseCustomTargetingSummary(targeting) {
  return joinNames(targeting?.custom_audiences, 8);
}

function parseDetailedTargetingSummary(targeting) {
  const specs = targeting?.flexible_spec;
  if (!specs?.length) return null;

  const names = [];
  for (const spec of specs) {
    for (const entries of Object.values(spec)) {
      if (!Array.isArray(entries)) continue;
      for (const entry of entries) {
        if (entry.name?.trim()) names.push(entry.name.trim());
      }
    }
  }

  if (names.length === 0) return null;
  const unique = [...new Set(names)];
  const shown = unique.slice(0, 8);
  const suffix = unique.length > 8 ? ` +${unique.length - 8} more` : "";
  return shown.join(", ") + suffix;
}

// Without chosen placements, Meta picks them itself and sends none
function parsePlacementsSummary(targeting) {
  if (!targeting) return null;

  const parts = [];

  if (targeting.publisher_platforms?.length) {
    parts.push(targeting.publisher_platforms.map(titleCase).join(", "));
  }
  if (targeting.facebook_positions?.length) {
    parts.push(`Facebook: ${targeting.facebook_positions.map(titleCase).join(", ")}`);
  }
  if (targeting.instagram_positions?.length) {
    parts.push(`Instagram: ${targeting.instagram_positions.map(titleCase).join(", ")}`);
  }

  return parts.length > 0 ? parts.join(" · ") : null;
}

// Who an ad set is shown to and where, as short texts. The names are those of the database columns
export function describeAdset(adset) {
  const targeting = adset.targeting;

  return {
    performance_goal: formatPerformanceGoal(adset.optimization_goal),
    location_summary: parseLocationSummary(targeting),
    age_summary: parseAgeSummary(targeting),
    custom_targeting_summary: parseCustomTargetingSummary(targeting),
    detailed_targeting_summary: parseDetailedTargetingSummary(targeting),
    placements_summary: parsePlacementsSummary(targeting),
  };
}
