import { expect, test } from "vitest";

import { mergeProjectSocials } from "@/utils/client-portal/mergeProjectSocials";
import { toExternalUrl } from "@/utils/shared/externalUrl";

test("each network gets the first link that is filled in, over all projects", () => {
  const links = mergeProjectSocials([
    { socials: { instagram: "  ", facebook: " facebook.com/one " } },
    { socials: null },
    { socials: { instagram: "instagram.com/two", facebook: "facebook.com/two", google: "g.page/x" } },
  ]);
  expect(links).toEqual({ instagram: "instagram.com/two", facebook: "facebook.com/one", linkedin: undefined, youtube: undefined });
});

test("a link that is not a web address stays harmless", () => {
  const { instagram } = mergeProjectSocials([{ socials: { instagram: "javascript:alert(1)" } }]);
  expect(toExternalUrl(instagram)).toBe("https://javascript:alert(1)");
});
