import { act, createElement, useState } from "react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { lazyPage } from "@/app/lazyPage";
import { Redirect } from "@/components/auth/Redirect";
import { AppLayout } from "@/components/layout/AppLayout";
import { createTinyDocument } from "./tinyDocument";

// Of the frame only the open page matters here
vi.mock("framer-motion", () => ({ m: { main: ({ ref, children }) => createElement("main", { ref }, children) } }));
vi.mock("@/components/layout/AppSidebar", () => ({ AppSidebar: () => "frame: " }));
vi.mock("@/components/layout/AppHeader", () => ({ AppHeader: () => null }));
vi.mock("@/components/layout/AppBottomNav", () => ({ AppBottomNav: () => null }));
vi.mock("@/components/layout/AppMobileSidebar", () => ({ AppMobileSidebar: () => null }));
vi.mock("@/components/shared/FullPageSpinner", () => ({ FullPageSpinner: () => "spinner" }));

// A page that is downloaded when the test says so
function createDownload(Page) {
  const { promise, resolve } = Promise.withResolvers();
  return { page: lazyPage(() => promise, "Page"), finish: () => act(async () => resolve({ Page })) };
}

let screen;
let root;

async function openApp(children) {
  const router = createMemoryRouter([{ element: createElement(AppLayout, { sidebar: [], header: {} }), children }]);
  await act(async () => root.render(createElement(RouterProvider, { router })));
  return (address) => act(async () => router.navigate(address));
}

beforeEach(async () => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  screen = createTinyDocument();
  const { createRoot } = await import("react-dom/client");
  root = createRoot(screen);
});

afterEach(() => act(async () => root.unmount()));

test("the first page shows a spinner inside the frame, and the next one leaves the page before it until it is there", async () => {
  const general = createDownload(() => "General");
  const roles = createDownload(() => "Roles");
  const goTo = await openApp([
    { path: "/", element: general.page },
    { path: "/roles", element: roles.page },
  ]);

  expect(screen.visibleText).toBe("frame: spinner");
  await general.finish();
  expect(screen.visibleText).toBe("frame: General");

  await goTo("/roles");
  expect(screen.visibleText).toBe("frame: General");
  await roles.finish();
  expect(screen.visibleText).toBe("frame: Roles");
});

test("a redirect shows a spinner until the page it leads to is there", async () => {
  const home = createDownload(() => "Home");
  await openApp([
    { path: "/", element: createElement(Redirect, { to: "/home" }) },
    { path: "/home", element: home.page },
  ]);

  expect(screen.visibleText).toBe("frame: spinner");
  await home.finish();
  expect(screen.visibleText).toBe("frame: Home");
});

test("two addresses with the same page keep nothing of each other", async () => {
  let opened = 0;
  function Page() {
    const [number] = useState(() => (opened += 1));
    return `page ${number}`;
  }
  const campaign = createDownload(Page);
  const ad = createDownload(Page);
  const goTo = await openApp([
    { path: "/", element: campaign.page },
    { path: "/ad", element: ad.page },
  ]);

  await campaign.finish();
  const before = screen.visibleText;
  await ad.finish();
  await goTo("/ad");
  expect(screen.visibleText).not.toBe(before);
});
