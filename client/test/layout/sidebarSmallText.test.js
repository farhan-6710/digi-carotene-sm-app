import { describe, expect, it } from "vitest";

import { getSidebarSmallText } from "@/utils/layout/sidebarSmallText";

describe("the small line under the logo in the sidebar", () => {
  it("is the name of the organisation", () => {
    expect(getSidebarSmallText("Bright Media", "Team portal")).toBe("Bright Media");
    expect(getSidebarSmallText("Bright Media", "Client portal")).toBe("Bright Media");
  });

  it("is the name of the portal for Digi Carotene, whose name stands above it", () => {
    expect(getSidebarSmallText("Digi Carotene", "Team portal")).toBe("Team portal");
    expect(getSidebarSmallText("Digi Carotene", "Client portal")).toBe("Client portal");
  });

  it("is the name of the portal without an organisation", () => {
    expect(getSidebarSmallText("", "Client portal")).toBe("Client portal");
  });
});
