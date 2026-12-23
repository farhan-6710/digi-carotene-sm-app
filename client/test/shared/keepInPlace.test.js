import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { keepInPlace } from "@/utils/shared/keepInPlace";

const area = (overflowY, scrollHeight, parentElement = null) => ({
  overflowY, scrollHeight, clientHeight: 500, scrollTop: 100, parentElement,
});
const pager = (top, parentElement) => ({ parentElement, getBoundingClientRect: () => ({ top }) });

describe("keepInPlace", () => {
  beforeEach(() => {
    vi.stubGlobal("getComputedStyle", (element) => ({ overflowY: element.overflowY }));
    vi.stubGlobal("document", { scrollingElement: { scrollTop: 100 } });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("scrolls by as much as the element moved, up and down", () => {
    const page = area("auto", 2000);
    keepInPlace(pager(260, page), 300);
    expect(page.scrollTop).toBe(60);
    keepInPlace(pager(350, page), 300);
    expect(page.scrollTop).toBe(110);
  });

  it("scrolls the nearest area that has something to scroll", () => {
    const page = area("auto", 2000);
    const wideTable = area("auto", 500, page);
    keepInPlace(pager(250, wideTable), 300);
    expect(wideTable.scrollTop).toBe(100);
    expect(page.scrollTop).toBe(50);
  });

  it("scrolls the document when no part of the page scrolls", () => {
    keepInPlace(pager(250, area("visible", 2000)), 300);
    expect(document.scrollingElement.scrollTop).toBe(50);
  });
});
