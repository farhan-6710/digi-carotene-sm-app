import { describe, expect, it } from "vitest";

import { toCrmSettings } from "@/utils/crm-settings/crmSettings";

const picklists = [
  { id: "1", type: "source", key: "meta", label: "Meta Ads", active: true },
  { id: "2", type: "source", key: "fair", label: "Trade fair", active: false },
  { id: "3", type: "city", key: "meta", label: "Metapur", active: true },
];
const settings = { stage_config: [{ key: "won", label: "Closed", visible: true, probability: 100 }], cold_after_days: 7 };

describe("toCrmSettings", () => {
  it("always gives all stages: the saved ones first, the rest with their default label", () => {
    const { stages, stageLabel } = toCrmSettings({ settings, picklists });
    expect(stages).toHaveLength(11);
    expect(stages[0]).toMatchObject({ key: "won", label: "Closed" });
    expect(stageLabel("won")).toBe("Closed");
    expect(stageLabel("lost")).toBe("Lost");
  });

  it("offers only values that are in use, but keeps the label of the others", () => {
    const { picklistOptions, picklistLabel } = toCrmSettings({ settings, picklists });
    expect(picklistOptions("source").map((item) => item.key)).toEqual(["meta"]);
    expect(picklistLabel("source", "fair")).toBe("Trade fair");
  });

  it("keeps the same key of two lists apart, and shows an unknown key as it is", () => {
    const { picklistLabel } = toCrmSettings({ settings, picklists });
    expect(picklistLabel("source", "meta")).toBe("Meta Ads");
    expect(picklistLabel("city", "meta")).toBe("Metapur");
    expect(picklistLabel("city", "goa")).toBe("goa");
    expect(picklistLabel("city", null)).toBe("");
  });

  it("says when the settings are missing, so no form saves the defaults over them", () => {
    expect(toCrmSettings({ settings: null, picklists }).hasSettings).toBe(false);
    expect(toCrmSettings({ settings, picklists }).hasSettings).toBe(true);
  });
});
