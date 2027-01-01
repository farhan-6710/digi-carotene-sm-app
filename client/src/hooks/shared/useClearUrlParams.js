import { useSearchParams } from "react-router";

import { withUrlParams } from "@/utils/shared/urlParams";

// Takes several values out of the address in one step. Two steps in a row would undo each other
export function useClearUrlParams(names) {
  const [, setSearchParams] = useSearchParams();
  const empty = Object.fromEntries(names.map((name) => [name, ""]));
  return () => setSearchParams((current) => withUrlParams(current, empty), { replace: true });
}
