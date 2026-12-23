import { beforeEach, describe, expect, test, vi } from "vitest";

import {
  createKpiSettings,
  fetchAdLearning,
  fetchAdsetLearning,
  fetchCampaignLearning,
} from "@/services/growth/learningService";
import { loadLearning } from "@/utils/growth/learning/loadLearning";

vi.mock("@/services/growth/learningService");

const ACCOUNT = { id: "acc", platform: "meta_ads" };
const FIRST_VISIT = { name: "Winter", objective: "OUTCOME_SALES", days: [{}], kpi_config: null };
const SAVED = { primary_kpi: "ctr" };

beforeEach(() => vi.resetAllMocks());

describe("loading a learning tab", () => {
  test("a first visit saves the settings that fit the goal, and uses what the server saved", async () => {
    fetchCampaignLearning.mockResolvedValue(FIRST_VISIT);
    createKpiSettings.mockResolvedValue(SAVED);
    expect((await loadLearning("campaign", ACCOUNT, "c1")).kpi_config).toBe(SAVED);
    expect(createKpiSettings).toHaveBeenCalledExactlyOnceWith({
      ad_account_id: "acc", level: "campaign", item_id: "c1", primary_kpi: "roas", primary_direction: "higher",
      secondary_kpis: ["results_per_day", "ctr", "frequency"],
    });
  });

  test("settings that exist are used and nothing is saved", async () => {
    fetchAdsetLearning.mockResolvedValue({ ...FIRST_VISIT, kpi_config: SAVED });
    expect((await loadLearning("adset", ACCOUNT, "s1")).kpi_config).toBe(SAVED);
    expect(createKpiSettings).not.toHaveBeenCalled();
  });

  test("without days there is nothing to show and nothing is saved", async () => {
    fetchCampaignLearning.mockResolvedValue({ ...FIRST_VISIT, days: [] });
    expect(await loadLearning("campaign", ACCOUNT, "c1")).toBeNull();
    fetchCampaignLearning.mockResolvedValue(null);
    expect(await loadLearning("campaign", ACCOUNT, "c1")).toBeNull();
    expect(createKpiSettings).not.toHaveBeenCalled();
  });

  test("an ad uses the settings that fit its goal, unsaved, also without days", async () => {
    fetchAdLearning.mockResolvedValue({ ...FIRST_VISIT, days: [] });
    const learning = await loadLearning("ad", ACCOUNT, "a1");
    expect(learning.kpi_config).toMatchObject({ primary_kpi: "roas", min_results: 10 });
    expect(createKpiSettings).not.toHaveBeenCalled();
  });

  test("a failed load or save is an error", async () => {
    fetchCampaignLearning.mockRejectedValueOnce(new Error("No connection"));
    await expect(loadLearning("campaign", ACCOUNT, "c1")).rejects.toThrow("No connection");
    fetchCampaignLearning.mockResolvedValue(FIRST_VISIT);
    createKpiSettings.mockRejectedValue(new Error("Not saved"));
    await expect(loadLearning("campaign", ACCOUNT, "c1")).rejects.toThrow("Not saved");
  });
});
