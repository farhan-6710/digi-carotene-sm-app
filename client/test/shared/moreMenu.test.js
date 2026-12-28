import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { Pencil, Trash2 } from "lucide-react";
import { expect, test } from "vitest";

import { MoreMenu } from "@/components/shared/MoreMenu";

const editAction = { label: "Edit", name: "Edit the shoot of Asha", Icon: Pencil, onSelect: () => {} };
const deleteAction = { label: "Delete plan", Icon: Trash2, onSelect: () => {}, isDelete: true };

const show = (props) => renderToStaticMarkup(createElement(MemoryRouter, null, createElement(MoreMenu, props)));

test("no action shows nothing", () => {
  expect(show({ actions: [null, false] })).toBe("");
});

test("one action is a button and not a menu", () => {
  const html = show({ actions: [null, deleteAction] });
  expect(html).not.toContain('aria-haspopup="menu"');
  expect(html).toContain('aria-label="Delete plan"');
  expect(html).toContain(">Delete</span>");
});

test("one action that opens a page is a link", () => {
  expect(show({ actions: [{ label: "History", Icon: Pencil, to: "/history" }] })).toMatch(/^<a [^>]*href="\/history"/);
});

test("one action in a row is an icon with the full name", () => {
  const html = show({ actions: [editAction], rowName: "the shoot of Asha" });
  expect(html).toContain('aria-label="Edit the shoot of Asha"');
  expect(html).not.toContain("<span");
});

test("two actions are in a menu", () => {
  const html = show({ actions: [editAction, deleteAction], rowName: "the shoot of Asha" });
  expect(html).toContain('aria-haspopup="menu"');
  expect(html).toContain('aria-label="More for the shoot of Asha"');
});
