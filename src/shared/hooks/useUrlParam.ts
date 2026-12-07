import { useCallback } from "react";
import { useSearchParams } from "react-router";

import { parseUrlParam, withUrlParam } from "@/shared/utils/urlParamUtils";

/**
 * One filter / tab / sort value kept in the URL (`?name=value`).
 * The default value is not written to the URL. Updates replace history.
 */
export function useUrlParam<T extends string>(
  name: string,
  defaultValue: T,
  allowed?: readonly T[],
): [T, (next: T) => void] {
  const [searchParams, setSearchParams] = useSearchParams();
  const value = parseUrlParam(searchParams.get(name), defaultValue, allowed);

  const setValue = useCallback(
    (next: T) => {
      setSearchParams((prev) => withUrlParam(prev, name, next, defaultValue), { replace: true });
    },
    [defaultValue, name, setSearchParams],
  );

  return [value, setValue];
}
