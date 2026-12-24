import { REPORT_TOP_POSTS } from "@/constants/analytics-reports/client-report/clientReport";
import {
  countFollowers,
  sumFollowersGained,
  sumPostInteractionTotals,
  toPostRow,
} from "@/utils/growth/content/instagramPostMetrics";
import { toPdfText } from "@/utils/analytics-reports/client-report/pdfText";
import { firstLoadedDay, getOldDataNotes } from "@/utils/analytics-reports/client-report/reportNotes";
import { formatReportDay } from "@/utils/analytics-reports/client-report/reportPeriod";
import { formatCompact } from "@/utils/growth/shared/formatters";

const MAX_CAPTION_LENGTH = 90;
const POST_COLUMNS = ["Reach", "Views", "Likes", "Comments", "Saves", "Shares"];

const FACEBOOK_NOTE = {
  text: "Only the followers of this page are included.",
  hint: "Posts of a Facebook page are not stored. See them on the Social media page.",
};
const NOT_LOADED_NOTE = {
  text: "The posts of this account are not included.",
  hint: 'Its numbers were never loaded. Choose "Update numbers" on the Social media page.',
};
const NO_FOLLOWER_DAYS_NOTE = {
  text: "Followers gained are not available for this period.",
  hint: "Instagram gives them only for the 30 days before an update.",
};

// A follower number that was never loaded is left out, it is not 0
const followersStat = (followers) => (followers > 0 ? [{ label: "Followers now", value: formatCompact(followers) }] : []);

// The part of the report about an account without stored posts: only its followers
export function buildFollowersSection(account) {
  return {
    account,
    stats: followersStat(account.followers),
    table: null,
    notes: [account.platform === "facebook" ? FACEBOOK_NOTE : NOT_LOADED_NOTE],
  };
}

// Cuts a long caption after a whole word
const shorten = (caption) =>
  caption.length > MAX_CAPTION_LENGTH ? `${caption.slice(0, MAX_CAPTION_LENGTH).replace(/\s\S{0,20}$/, "")}...` : caption;

// The posts with the most reach and likes. The days are in UTC, as the period of the posts is
function buildTopPostsTable(posts) {
  const best = [...posts].sort((a, b) => b.reach + b.likes - (a.reach + a.likes)).slice(0, REPORT_TOP_POSTS);
  const rows = best.map((post) => {
    const row = toPostRow(post);
    const day = formatReportDay(post.created_at.slice(0, 10));
    const caption = toPdfText(row.caption);
    return {
      id: post.id,
      name: shorten(caption) || row.mediaType,
      detail: caption ? `${row.mediaType}, ${day}` : day,
      values: [row.reach, row.views, row.likes, row.comments, row.saves, row.shares].map(formatCompact),
    };
  });
  const title = rows.length === 1 ? "The post" : `The ${rows.length} posts with the most reach and likes`;
  return { title, nameColumn: "Post", columns: POST_COLUMNS, rows };
}

function followersGainedStat(followerDays, from) {
  if (followerDays.length === 0) return [];
  const firstDay = followerDays[0].date;
  return [{
    label: "Followers gained",
    value: formatCompact(sumFollowersGained(followerDays)),
    detail: firstDay > from ? `from ${formatReportDay(firstDay)}` : null,
  }];
}

function buildInstagramNotes(account, posts, followerDays, { from, to }) {
  const firstDay = firstLoadedDay(account);
  const notes = getOldDataNotes(account, to, "Social media");
  if (firstDay && from < firstDay) {
    notes.push({ text: `Posts before ${formatReportDay(firstDay)} are not included.`, hint: "An update keeps the posts of 90 days." });
  }
  if (posts.length === 0 && notes.length === 0) notes.push({ text: "No posts were published in this period." });
  if (followerDays.length === 0) notes.push(NO_FOLLOWER_DAYS_NOTE);
  return notes;
}

// The part of the report about one Instagram account. The numbers are those of Social media
export function buildInstagramSection(account, profile, posts, followerDays, range) {
  const totals = sumPostInteractionTotals(posts);
  const postStats = [
    ["Posts", posts.length],
    ["Reach", posts.reduce((sum, post) => sum + post.reach, 0)],
    ["Views", totals.views],
    ["Likes", totals.likes],
    ["Comments", totals.comments],
    ["Saves", totals.saves],
    ["Shares", totals.shares],
    ["Reposts", totals.reposts],
  ].map(([label, value]) => ({ label, value: formatCompact(value) }));

  return {
    account,
    stats: [
      ...followersStat(countFollowers(account, profile)),
      ...followersGainedStat(followerDays, range.from),
      ...(posts.length > 0 ? postStats : []),
    ],
    table: posts.length > 0 ? buildTopPostsTable(posts) : null,
    notes: buildInstagramNotes(account, posts, followerDays, range),
  };
}
