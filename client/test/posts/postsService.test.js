import axios from "axios";
import { beforeEach, expect, test, vi } from "vitest";

import { deletePostsByIds, fetchPost } from "@/services/posts/postsService";
import { getMonthDays } from "@/utils/posts/monthDays";

vi.mock("axios", () => ({ default: vi.fn() }));

beforeEach(() => axios.mockReset().mockResolvedValue({ data: [] }));

test("a post that is missing or not allowed is null, and any other error is thrown", async () => {
  axios.mockRejectedValueOnce({ status: 404 });
  expect(await fetchPost("p1")).toBeNull();

  axios.mockRejectedValueOnce({ status: 500, message: "Broken" });
  await expect(fetchPost("p1")).rejects.toMatchObject({ message: "Broken" });
});

test("a month goes from its first to its last day, in a leap year too", () => {
  expect(getMonthDays(2028, 2)).toEqual({ from: "2028-02-01", to: "2028-02-29" });
  expect(getMonthDays(2026, 12)).toEqual({ from: "2026-12-01", to: "2026-12-31" });
});

test("deleting several posts goes one by one and stops at the first that fails", async () => {
  axios.mockResolvedValueOnce({ data: {} }).mockRejectedValueOnce({ message: "Post not found." });
  await expect(deletePostsByIds(["a", "a", "b", "c"])).rejects.toMatchObject({ message: "Post not found." });
  expect(axios).toHaveBeenCalledTimes(2);
});
