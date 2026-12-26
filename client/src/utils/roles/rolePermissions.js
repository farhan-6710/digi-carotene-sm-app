import { SCREENS } from "@/constants/shared/permissions";

// Every action of a screen, as far as it goes. A screen that is turned on starts like this
export function allowEverything(screen) {
  return Object.fromEntries(screen.actions.map((action) => [action.id, "all"]));
}

// Every action of every screen, for a new role
export function allowAllScreens() {
  return Object.fromEntries(SCREENS.map((screen) => [screen.id, allowEverything(screen)]));
}

// The actions of one screen that are on. "own" stands only where there is a choice
function cleanActions(screen, allowed) {
  const actions = screen.actions.filter((action) => allowed[action.id]);
  return Object.fromEntries(
    actions.map((action) => {
      const isOwn = action.own && allowed[action.id] === "own";
      return [action.id, isOwn ? "own" : "all"];
    }),
  );
}

// The permissions as the form shows and saves them: only screens and actions that exist, always in the same order.
// A screen that can't be opened is left out
export function cleanPermissions(permissions) {
  const openScreens = SCREENS.filter((screen) => permissions[screen.id]?.read);
  return Object.fromEntries(openScreens.map((screen) => [screen.id, cleanActions(screen, permissions[screen.id])]));
}

// Between two screens. The first space never breaks, so no line starts with a dot
const DOT = "\u00a0· ";

// What a role opens, in one or two short sentences: "Opens Dashboard · Shoots. Own work only: Tasks · Projects."
export function describeRole({ is_admin, permissions }) {
  if (is_admin) return "May see and change everything.";

  const open = cleanPermissions(permissions);
  const namesOf = (scope) => SCREENS.filter((screen) => open[screen.id]?.read === scope).map((screen) => screen.label);
  const all = namesOf("all");
  const own = namesOf("own");

  if (all.length === SCREENS.length) return "Opens every screen.";
  if (all.length + own.length === 0) return "Opens nothing yet.";
  return [all.length > 0 && `Opens ${all.join(DOT)}.`, own.length > 0 && `Own work only: ${own.join(DOT)}.`]
    .filter(Boolean)
    .join(" ");
}
