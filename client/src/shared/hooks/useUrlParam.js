import { useCallback } from "react";
import { useSearchParams } from "react-router";

import { parseUrlParam, withUrlParam } from "@/shared/utils/urlParamUtils";

/**
 * One filter / tab / sort value kept in the URL (`?name=value`).
 * The default value is not written to the URL. Updates replace history.
 */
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
