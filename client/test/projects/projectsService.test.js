import axios from "axios";
import { beforeEach, expect, test, vi } from "vitest";

import { deleteDevProjectsByIds } from "@/services/projects/devProjectsService";
import { fetchProjectById } from "@/services/projects/projectsService";

vi.mock("axios", () => ({ default: vi.fn() }));

beforeEach(() => axios.mockReset());

test("a project that is missing or not allowed is null, and any other error is thrown", async () => {
  axios.mockRejectedValueOnce({ status: 404 });
  expect(await fetchProjectById("p1")).toBeNull();

  axios.mockRejectedValueOnce({ status: 500, message: "Broken" });
  await expect(fetchProjectById("p1")).rejects.toMatchObject({ message: "Broken" });
});

test("deleting several projects goes one by one and stops at the first that fails", async () => {
  axios.mockResolvedValueOnce({ data: {} }).mockRejectedValueOnce({ message: "Has posts" });
  await expect(deleteDevProjectsByIds(["a", "a", "b", "c"])).rejects.toMatchObject({ message: "Has posts" });
  expect(axios).toHaveBeenCalledTimes(2);
});
