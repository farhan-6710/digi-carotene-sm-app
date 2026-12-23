import { describe, expect, test } from "vitest";

import { postsSavedToast } from "@/utils/posts/postsSavedToast";

describe("postsSavedToast", () => {
  test("describes created, requested and mixed saves", () => {
    expect(postsSavedToast(2, 0)).toEqual({ type: "success", message: "2 posts added." });
    expect(postsSavedToast(0, 1).type).toBe("info");
    expect(postsSavedToast(1, 2).message).toBe("1 post added. 2 sent for approval, because the time is over.");
  });
});
