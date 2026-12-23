import { useCallback } from "react";
import { useSearchParams } from "react-router";

import { parseUrlParam, withUrlParam } from "@/utils/shared/urlParamUtils";

// One filter, tab or sort value kept in the address (`?name=value`), so a link opens the same view. The default is left
// out, and a change does not add a step to the browser history
export function useUrlParam(name, defaultValue, allowed) {
  const [searchParams, setSearchParams] = useSearchParams();
  const value = parseUrlParam(searchParams.get(name), defaultValue, allowed);

  const setValue = useCallback(
    (next) => {
      setSearchParams((prev) => withUrlParam(prev, name, next, defaultValue), { replace: true });
    },
    [defaultValue, name, setSearchParams],
  );

  return [value, setValue];
}
