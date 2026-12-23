import axios from "axios";
import { beforeEach, expect, test, vi } from "vitest";

import { deleteTeamMembersWithoutWork, deleteTeamMembersWithWork } from "@/services/team/teamMembersService";

vi.mock("axios", () => ({ default: vi.fn() }));

const STILL_LINKED = { status: 409, code: "TEAM_MEMBER_STILL_LINKED" };

beforeEach(() => axios.mockReset());

test("those who still have work stay and are named, the others are deleted", async () => {
  axios.mockResolvedValueOnce({}).mockRejectedValueOnce(STILL_LINKED).mockResolvedValueOnce({});
  expect(await deleteTeamMembersWithoutWork(["a", "b", "c"])).toEqual(["b"]);
  expect(axios).toHaveBeenCalledTimes(3);
});

test("any other error stops it, such as the only admin", async () => {
  axios.mockRejectedValueOnce({ status: 409, message: "This is the only admin." });
  await expect(deleteTeamMembersWithoutWork(["a", "b"])).rejects.toMatchObject({ message: "This is the only admin." });
  expect(axios).toHaveBeenCalledTimes(1);
});

test("after the second question their work is ended too", async () => {
  axios.mockResolvedValue({});
  await deleteTeamMembersWithWork(["a", "b"]);
  expect(axios.mock.calls.map(([request]) => request.params)).toEqual([{ force: true }, { force: true }]);
});
