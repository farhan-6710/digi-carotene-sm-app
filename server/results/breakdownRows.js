import { sumMetrics } from "./breakdownNumbers";

const AGES = ["18-24", "25-34", "35-44", "45-54", "55-64", "65+"];
const GENDERS = { male: "Male", female: "Female", unknown: "Uncategorised" };

// The names of the places where Meta shows ads
const PLACEMENTS = {
  feed: "Feed",
  instagram_reels: "Instagram Reels",
  instagram_stories: "Instagram Stories",
  instagram_explore: "Instagram Explore",
  instagram_explore_home: "Explore home",
  instagram_search: "Instagram Search",
  instagram_profile_feed: "Instagram Profile Feed",
  facebook_reels: "Facebook Reels",
  facebook_stories: "Facebook Stories",
  story: "Stories",
  video_feeds: "Video Feeds",
  right_hand_column: "Right Column",
  marketplace: "Marketplace",
  search: "Search",
  messenger_inbox: "Messenger Inbox",
  an_classic: "Audience Network",
};

// A new place gets a name from its own word: "new_spot" is "New Spot"
const titleCase = (word) =>
  word
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

// The known names in their order, then the others by the alphabet
function sortNames(names, order) {
  const others = names.filter((name) => !order.includes(name)).sort();
  return [...order.filter((name) => names.includes(name)), ...others];
}

// The cells with the same age, gender or placement together, such as { male: [cell, cell] }
const groupBy = (cells, name) => Object.groupBy(cells, (cell) => cell[name] ?? "unknown");

const toRow = (id, values, metrics) => ({ id, age: null, gender: null, placement: null, isAgeSummary: false, ...values, metrics });

function getAgeRows(cells) {
  const groups = groupBy(cells, "age");
  return sortNames(Object.keys(groups), AGES).map((age) => toRow(`age-${age}`, { age }, sumMetrics(groups[age])));
}

function getGenderRows(cells) {
  const groups = groupBy(cells, "gender");
  return sortNames(Object.keys(groups), Object.keys(GENDERS)).map((gender) =>
    toRow(`gender-${gender}`, { gender: GENDERS[gender] ?? gender }, sumMetrics(groups[gender])),
  );
}

// The place that was seen most comes first
function getPlacementRows(cells) {
  return Object.entries(groupBy(cells, "placement"))
    .map(([place, group]) =>
      toRow(`placement-${place}`, { placement: PLACEMENTS[place] ?? titleCase(place) }, sumMetrics(group)),
    )
    .sort((a, b) => b.metrics.impressions - a.metrics.impressions);
}

// Each age as in Ads Manager: first a row "All", then its genders. `ageCells` hold Meta's own numbers for "All",
// because one person can be counted under two genders
function getAgeGenderRows(cells, ageCells) {
  const both = cells.filter((cell) => cell.age && cell.gender);
  const ages = new Set([...both, ...ageCells].map((cell) => cell.age).filter(Boolean));
  return sortNames([...ages], AGES).flatMap((age) => {
    const ofAge = both.filter((cell) => cell.age === age);
    const all = ageCells.find((cell) => cell.age === age)?.metrics ?? sumMetrics(ofAge);
    const genders = sortNames(ofAge.map((cell) => cell.gender), Object.keys(GENDERS));
    return [
      toRow(`${age}-all`, { age, gender: "All", isAgeSummary: true }, all),
      ...genders.map((gender) =>
        toRow(
          `${age}-${gender}`,
          { gender: GENDERS[gender] ?? gender },
          ofAge.find((cell) => cell.gender === gender).metrics,
        ),
      ),
    ];
  });
}

function getRows(breakdowns, cells, ageCells) {
  const hasAge = breakdowns.includes("age");
  const hasGender = breakdowns.includes("gender");

  if (breakdowns.includes("placement")) return getPlacementRows(cells);
  if (hasAge && hasGender) return getAgeGenderRows(cells, ageCells);
  if (hasAge) return getAgeRows(cells);
  if (hasGender) return getGenderRows(cells);
  return [];
}

// The table for the chosen breakdowns: { rows, total }
export function buildBreakdown(breakdowns, cells, ageCells = []) {
  return { rows: getRows(breakdowns, cells, ageCells), total: sumMetrics(cells) };
}
