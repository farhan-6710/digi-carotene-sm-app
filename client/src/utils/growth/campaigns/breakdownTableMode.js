// How the table of days is split. Age and gender together give two first columns. Without a split: the days
export function getBreakdownTableMode(breakdowns) {
  const labels = breakdowns.includes("placement")
    ? ["Placement"]
    : [breakdowns.includes("age") && "Age", breakdowns.includes("gender") && "Gender"].filter(Boolean);

  return {
    isBreakdown: labels.length > 0,
    leadingColumns: (labels.length > 0 ? labels : ["Date"]).map((label) => ({ label })),
    title: labels.length > 0 ? `By ${labels.join(" and ").toLowerCase()}` : "Day by day",
  };
}
