import { describe, expect, test } from "bun:test";

import type { Post } from "@/features/posts-management/types/types";
import {
  buildClientReportSummaries,
  buildReportStatsFromSummaries,
  flattenReportRows,
} from "@/features/reports/utils/reportsUtils";
import { buildReportStatCards } from "@/features/reports/utils/reportStatCards";
import { formatPostedOn, formatReportTableDate } from "@/features/reports/utils/reportsFormat";
import { decodeClientReportId, encodeClientReportId } from "@/features/reports/utils/reportsPaths";

const BASE_POST: Post = {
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

const post = (patch: Partial<Post>): Post => ({ ...BASE_POST, ...patch });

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
      notPostedCount: 1,
    });
    expect(summary.posts[0]).toMatchObject({ clientTotalPosts: 4, clientPostedCount: 1 });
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

describe("flattenReportRows / buildReportStatsFromSummaries", () => {
  test("flatten rows and total the summaries", () => {
    const summaries = buildClientReportSummaries([
      post({ id: "a", status: "posted" }),
      post({ id: "b", client_name: "Beta", status: "scheduled" }),
    ]);
    expect(flattenReportRows(summaries).map((row) => row.id)).toEqual(["a", "b"]);
    expect(buildReportStatsFromSummaries(summaries)).toEqual({
      clients: 2,
      totalPosts: 2,
      posted: 1,
      scheduled: 1,
      notPosted: 0,
    });
  });
});

describe("buildReportStatCards", () => {
  test("shows placeholders before a report is generated", () => {
    const cards = buildReportStatCards([], false, "Mar 2026");
    expect(cards.map((card) => card.value)).toEqual(["—", "—", "—", "—"]);
    expect(cards[0].delta).toBe("Select a date range");
  });

  test("shows totals and marks Posted negative when editing outnumbers it", () => {
    const summaries = buildClientReportSummaries([
      post({ id: "a", status: "editing" }),
      post({ id: "b", status: "editing" }),
      post({ id: "c", status: "posted" }),
    ]);
    const cards = buildReportStatCards(summaries, true, "Mar 2026");
    expect(cards.map((card) => card.value)).toEqual(["1", "3", "1", "0"]);
    expect(cards[0].delta).toBe("Mar 2026");
    expect(cards[2]).toMatchObject({ delta: "2 editing", trend: "negative" });
  });
});

describe("formatters and ids", () => {
  test("format dates and posted-on text", () => {
    expect(formatReportTableDate("2026-03-10")).toBe("Mar 10, 2026");
    expect(formatPostedOn("2026-03-10", "10:00 AM")).toBe("Mar 10, 2026 · 10:00 AM");
    expect(formatPostedOn(null, "10:00 AM")).toBe("—");
  });

  test("client ids round-trip through the URL encoding", () => {
    const id = encodeClientReportId("A & B / C");
    expect(id).toBe("A%20%26%20B%20%2F%20C");
    expect(decodeClientReportId(id)).toBe("A & B / C");
  });
});
