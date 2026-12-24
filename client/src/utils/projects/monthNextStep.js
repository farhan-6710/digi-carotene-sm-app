import { serializeUrlDate } from "@/utils/shared/urlDateParams";

// "2 reels", "1 story". \u00a0 keeps the number and the word on one line
function toCountText(count, one) {
  const many = one.endsWith("y") ? `${one.slice(0, -1)}ies` : `${one}s`;
  return `${count}\u00a0${count === 1 ? one : many}`;
}

// What has to happen next for the promised posts of this month: first what is late, then what has no day yet.
// progress: from getMonthProgress
export function getMonthNextStep({ types, monthPosts, promised, done }, today) {
  const late = monthPosts.filter(
    (post) => post.status !== "posted" && post.to_be_posted_date < serializeUrlDate(today),
  ).length;
  const missing = types
    .filter((item) => item.promised > item.planned)
    .map((item) => toCountText(item.promised - item.planned, item.one));

  const steps = [
    late > 0 && `${toCountText(late, "post")} should be out already.`,
    missing.length > 0 && `Still to plan this month: ${missing.join(", ")}.`,
  ].filter(Boolean);

  if (steps.length > 0) return steps.join(" ");
  if (promised === 0) return "No posts are promised for this month.";
  return done === promised ? "Every promised post of this month is out." : "Every promised post has a day.";
}
