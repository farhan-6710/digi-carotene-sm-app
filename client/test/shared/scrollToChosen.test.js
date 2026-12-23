import { describe, expect, it } from "vitest";

import { scrollToChosen } from "@/utils/shared/scrollToChosen";

const box = (left, right) => ({ getBoundingClientRect: () => ({ left, right }) });
const row = (scrollLeft) => ({ ...box(0, 300), scrollLeft });

describe("scrollToChosen", () => {
  it("does not move the row when the item is fully visible", () => {
    const visible = row(40);
    scrollToChosen(visible, box(100, 300));
    expect(visible.scrollLeft).toBe(40);
  });

  it("moves only as far as needed, to both sides", () => {
    const toTheRight = row(0);
    scrollToChosen(toTheRight, box(250, 320));
    expect(toTheRight.scrollLeft).toBe(20);

    const toTheLeft = row(50);
    scrollToChosen(toTheLeft, box(-30, 60));
    expect(toTheLeft.scrollLeft).toBe(20);
  });

  it("does nothing without a chosen item", () => {
    const untouched = row(10);
    scrollToChosen(untouched, null);
    expect(untouched.scrollLeft).toBe(10);
  });
});
