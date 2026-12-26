import { isFilled } from "./isFilled";
import { PERMISSIONS } from "./permissionList";

const isObject = (value) => typeof value === "object" && value !== null && !Array.isArray(value);

// True when every action of this screen exists and has a value that it can have
function areKnownActions([screen, actions]) {
  if (!Object.hasOwn(PERMISSIONS, screen) || !isObject(actions)) return false;
  return Object.entries(actions).every(
    ([action, value]) => Object.hasOwn(PERMISSIONS[screen], action) && PERMISSIONS[screen][action].includes(value),
  );
}

// Why this role can't be saved, or null when it can. The form shows this text in a toast
export function findRoleProblem({ name, permissions }) {
  if (!isFilled(name)) return "Role name is required.";
  if (!isObject(permissions) || !Object.entries(permissions).every(areKnownActions)) {
    return "Pick permissions from the list.";
  }
  return null;
}
