import { beforeEach, describe, expect, test, vi } from "vitest";

import { fetchAdLearning, fetchAdsetLearning, fetchCampaignLearning } from "@/services/results/learningService";
import { loadLearning } from "@/utils/results/learning/loadLearning";

vi.mock("@/services/results/learningService");

const ACCOUNT = { id: "acc", platform: "meta_ads" };
const LEARNING = { name: "Winter", objective: "OUTCOME_SALES", days: [{}] };

beforeEach(() => vi.resetAllMocks());

describe("loading a learning tab", () => {
  test("a campaign and an ad set use the settings that fit their goal", async () => {
    const settings = {
      primary_kpi: "roas", primary_direction: "higher", secondary_kpis: ["results_per_day", "ctr", "frequency"],
      min_results: 10, last_goal_change_at: null,
    };
    fetchCampaignLearning.mockResolvedValue(LEARNING);
    expect(await loadLearning("campaign", ACCOUNT, "c1")).toEqual({ ...LEARNING, kpi_config: settings });
    fetchAdsetLearning.mockResolvedValue(LEARNING);
    expect(await loadLearning("adset", ACCOUNT, "s1")).toEqual({ ...LEARNING, kpi_config: settings });
  });

  test("without days there is nothing to show", async () => {
    fetchCampaignLearning.mockResolvedValue({ ...LEARNING, days: [] });
    expect(await loadLearning("campaign", ACCOUNT, "c1")).toBeNull();
    fetchCampaignLearning.mockResolvedValue(null);
    expect(await loadLearning("campaign", ACCOUNT, "c1")).toBeNull();
  });

  test("an ad uses the settings that fit its goal, also without days", async () => {
    fetchAdLearning.mockResolvedValue({ ...LEARNING, days: [] });
    const learning = await loadLearning("ad", ACCOUNT, "a1");
    expect(learning.kpi_config).toMatchObject({ primary_kpi: "roas", min_results: 10 });
  });

  test("a failed load is an error", async () => {
    fetchCampaignLearning.mockRejectedValueOnce(new Error("No connection"));
    await expect(loadLearning("campaign", ACCOUNT, "c1")).rejects.toThrow("No connection");
  });
});
