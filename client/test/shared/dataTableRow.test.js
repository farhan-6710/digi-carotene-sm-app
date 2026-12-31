import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { DataTableRow } from "@/components/shared/DataTableRow";

const navigate = vi.hoisted(() => vi.fn());
vi.mock("react-router", () => ({ useNavigate: () => navigate }));

beforeEach(() => vi.stubGlobal("window", { open: vi.fn() }));
afterEach(() => {
  vi.unstubAllGlobals();
  navigate.mockClear();
});

const row = () => DataTableRow({ to: "/leads/1" }).props;
const target = (nested) => ({ closest: () => nested });

test("a click opens the row in this tab", () => {
  row().onClick({});
  expect(navigate).toHaveBeenCalledWith("/leads/1");
  expect(window.open).not.toHaveBeenCalled();
});

test.each([
  ["Cmd", () => row().onClick({ metaKey: true })],
  ["Ctrl", () => row().onClick({ ctrlKey: true })],
  ["the middle button", () => row().onAuxClick({ button: 1, target: target(null) })],
])("%s opens it in a new tab", (_name, click) => {
  click();
  expect(window.open).toHaveBeenCalledWith("/leads/1", "_blank", "noopener");
  expect(navigate).not.toHaveBeenCalled();
});

test("the right button, and the middle one on a link inside the row, do not open the row", () => {
  row().onAuxClick({ button: 2, target: target(null) });
  row().onAuxClick({ button: 1, target: target({}) });
  expect(window.open).not.toHaveBeenCalled();
});
