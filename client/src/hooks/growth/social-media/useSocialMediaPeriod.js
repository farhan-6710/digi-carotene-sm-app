import { useMemo } from "react";

import { PERIOD_PARAM } from "@/constants/growth/social-media/socialMedia";
import { DEFAULT_PERIOD } from "@/constants/shared/periods";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { readPeriodParam, toPeriodParam } from "@/utils/growth/social-media/periodParam";
import { getPeriodRange } from "@/utils/shared/periodUtils";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

// The period of the social media pages. It is in the address, so the tabs, a post and Back keep it.
// range: { from, to } as text, or {} for "All"
export function useSocialMediaPeriod() {
  const [param, setParam] = useUrlParam(PERIOD_PARAM, toPeriodParam(DEFAULT_PERIOD));
  const period = useMemo(() => readPeriodParam(param), [param]);
  const range = useMemo(() => {
    const days = getPeriodRange(period);
    return days ? { from: serializeUrlDate(days.from), to: serializeUrlDate(days.to) } : {};
  }, [period]);

  return { range, periodProps: { value: period, onChange: (next) => setParam(toPeriodParam(next)) } };
}
