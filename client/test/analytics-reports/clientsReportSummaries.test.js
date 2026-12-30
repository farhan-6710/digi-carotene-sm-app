import { describe, expect, test } from "vitest";

import { buildClientReportSummaries, buildReportStatsFromSummaries } from "@/utils/analytics-reports/clientsReportSummaries";
import { buildReportStatCards } from "@/utils/analytics-reports/clientsReportCards";
import { formatPostedOn, formatReportRange } from "@/utils/analytics-reports/clientsReportFormat";
import { formatDate } from "@/utils/shared/formatDate";

const BASE_POST = {
  id: "post",
  project_id: "p1",
  client_name: "Acme",
  post_title: null,
  post_type: "reel",
  socials: null,
  post_links: null,
  to_be_posted_date: "2026-03-10",
  to_be_posted_time: "10:00 AM",
  posted_date: null,
  posted_time: null,
  status: "editing",
  content_pillar: null,
  context_description: null,
  script: null,
  reference_link: null,
  shoot_date: null,
  shoot_notes: null,
  source_production_plan_item_id: null,
  created_at: "2026-01-01",
};

const post = (patch) => ({ ...BASE_POST, ...patch });

describe("buildClientReportSummaries", () => {
  test("groups by client and counts posted, scheduled and editing", () => {
    const [summary] = buildClientReportSummaries([
      post({ id: "a", status: "posted" }),
      post({ id: "b", status: "scheduled" }),
      post({ id: "c", status: "editing" }),
      post({ id: "d", status: "sent_for_approval" }),
    ]);
    expect(summary).toMatchObject({
      clientName: "Acme",
      totalPosts: 4,
      postedCount: 1,
      scheduledCount: 1,
      inProgressCount: 2,
    });
    expect(summary.posts).toHaveLength(4);
  });

  test("sorts rows by date, then by post time", () => {
    const [summary] = buildClientReportSummaries([
      post({ id: "late", to_be_posted_date: "2026-03-11" }),
      post({ id: "pm", to_be_posted_time: "2:00 PM" }),
      post({ id: "am", to_be_posted_time: "11:00 AM" }),
    ]);
    expect(summary.posts.map((row) => row.id)).toEqual(["am", "pm", "late"]);
  });

  test("names posts with no client and orders clients by posted, total, then name", () => {
    const summaries = buildClientReportSummaries([
      post({ id: "1", client_name: undefined }),
      post({ id: "2", client_name: "Beta", status: "posted" }),
      post({ id: "3", client_name: "Cora" }),
      post({ id: "4", client_name: "Cora" }),
    ]);
    expect(summaries.map((s) => s.clientName)).toEqual(["Beta", "Cora", "Unknown client"]);
  });

  test("returns nothing for no posts", () => {
    expect(buildClientReportSummaries([])).toEqual([]);
  });
});

describe("buildReportStatsFromSummaries", () => {
  test("totals the summaries", () => {
    const summaries = buildClientReportSummaries([
      post({ id: "a", status: "posted" }),
      post({ id: "b", client_name: "Beta", status: "scheduled" }),
    ]);
    expect(buildReportStatsFromSummaries(summaries)).toEqual({
      clients: 2,
      totalPosts: 2,
      posted: 1,
      scheduled: 1,
      inProgress: 0,
    });
  });
});

describe("buildReportStatCards", () => {
  test("shows a dash, never 0, while there is no report", () => {
    const cards = buildReportStatCards(undefined, "Select date range");
    expect(cards.map((card) => card.value)).toEqual(["—", "—", "—", "—"]);
    expect(cards[0].description).toBe("Select a date range");
  });

  test("shows 0 for a report without posts", () => {
    expect(buildReportStatCards([], "Mar 2026").map((card) => card.value)).toEqual([0, 0, 0, 0]);
  });

  test("shows the totals and how many posts are still in progress", () => {
    const summaries = buildClientReportSummaries([
      post({ id: "a", status: "editing" }),
      post({ id: "b", status: "editing" }),
      post({ id: "c", status: "posted" }),
    ]);
    const cards = buildReportStatCards(summaries, "Mar 2026");
    expect(cards.map((card) => card.value)).toEqual([1, 3, 1, 0]);
    expect(cards[0].description).toBe("Mar 2026");
    expect(cards[2].description).toBe("2 still in progress");
  });
});

describe("formatters", () => {
  test("format dates and posted-on text", () => {
    expect(formatDate("2026-03-10")).toBe("Mar 10, 2026");
    expect(formatPostedOn("2026-03-10", "10:00 AM")).toBe("Mar 10, 2026 · 10:00\u00a0AM");
    expect(formatPostedOn(null, "10:00 AM")).toBe("—");
  });

  test("name the range, one day, or ask for one", () => {
    const from = new Date(2026, 2, 1);
    expect(formatReportRange(null)).toBe("Select date range");
    expect(formatReportRange({ from, to: from })).toBe("Mar 1, 2026");
    expect(formatReportRange({ from, to: new Date(2026, 2, 5) })).toBe("Mar 1, 2026 – Mar 5, 2026");
  });
});
