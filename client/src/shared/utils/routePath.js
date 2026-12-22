import { createPath } from "react-router";

export function routePath(to) {
  const path = typeof to === "string" ? to : createPath(to);
  return path.split("?")[0] ?? path;
}
