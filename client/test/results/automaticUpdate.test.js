import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { AdItemHeader } from "@/components/results/campaigns/AdItemHeader";
import { NumbersAgeNotice } from "@/components/results/shared/NumbersAgeNotice";
import { UpdateNumbersButton } from "@/components/results/shared/UpdateNumbersButton";
import { AuthContext } from "@/providers/authContext";
import { claimAutomaticUpdate } from "@/utils/results/shared/automaticUpdate";

const hoursAgo = (hours) => new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
const OLD = { id: "a", platform: "meta_ads", last_synced_at: hoursAgo(25) };

beforeEach(() => {
  const saved = new Map();
  vi.stubGlobal("sessionStorage", {
    getItem: (key) => saved.get(key) ?? null,
    setItem: (key, value) => saved.set(key, value),
  });
});
afterEach(() => vi.unstubAllGlobals());

describe("numbers load without a click", () => {
  test("once in a visit for each account with old numbers", () => {
    expect(claimAutomaticUpdate(OLD, true)).toBe(true);
    expect(claimAutomaticUpdate(OLD, true)).toBe(false);
    expect(claimAutomaticUpdate({ ...OLD, id: "b", platform: "instagram" }, true)).toBe(true);
  });

  test("when they were never loaded", () => {
    expect(claimAutomaticUpdate({ ...OLD, last_synced_at: null }, true)).toBe(true);
  });

  test("not when they are newer than a day, and that does not use up the visit", () => {
    expect(claimAutomaticUpdate({ ...OLD, last_synced_at: hoursAgo(23) }, true)).toBe(false);
    expect(claimAutomaticUpdate(OLD, true)).toBe(true);
  });

  test("never for a Facebook Page", () => {
    expect(claimAutomaticUpdate({ ...OLD, platform: "facebook", last_synced_at: null }, true)).toBe(false);
  });

  test("only for someone whose update saves its time, and a visit of someone else is not used up", () => {
    expect(claimAutomaticUpdate(OLD, false)).toBe(false);
    expect(claimAutomaticUpdate(OLD, true)).toBe(true);
  });

  test("not when the browser blocks its storage", () => {
    vi.stubGlobal("sessionStorage", undefined);
    expect(claimAutomaticUpdate(OLD, true)).toBe(false);
  });
});

describe("what the page shows", () => {
  const notice = (props) =>
    renderToStaticMarkup(createElement(NumbersAgeNotice, { lastSyncedAt: OLD.last_synced_at, isStale: true, ...props }));

  test("the button is disabled while the numbers load", () => {
    expect(renderToStaticMarkup(createElement(UpdateNumbersButton, { isUpdating: true }))).toContain('disabled=""');
    expect(renderToStaticMarkup(createElement(UpdateNumbersButton, { isUpdating: false }))).not.toContain('disabled=""');
  });

  test("the notice says that they load, or that it failed", () => {
    expect(notice()).toContain("Update them to see the newest.");
    expect(notice({ isUpdating: true })).toContain("The newest are loading now.");
    expect(notice({ hasFailed: true })).toContain("The newest did not load.");
  });

  test("old numbers of a campaign show one button, the one in the header", () => {
    const header = createElement(AdItemHeader, { name: "Summer", itemPaths: {}, activeTab: "overview", account: OLD });
    const page = createElement(QueryClientProvider, { client: new QueryClient() }, createElement(MemoryRouter, null, header));
    const html = renderToStaticMarkup(createElement(AuthContext.Provider, { value: {} }, page));
    expect(html).toContain("Update them to see the newest.");
    expect(html.match(/Update numbers/g)).toHaveLength(1);
  });
});
