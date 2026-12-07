import {
  REPORT_FROM_PARAM,
  REPORT_STATUS_PARAM,
  REPORT_TO_PARAM,
} from "@/features/reports/constants/reportsUrlParams";

export function encodeClientReportId(clientName: string): string {
  return encodeURIComponent(clientName);
}

export function decodeClientReportId(clientId: string): string {
  return decodeURIComponent(clientId);
}

export function getReportSearchParams(
  searchParams: URLSearchParams,
): URLSearchParams {
  const params = new URLSearchParams();
  const from = searchParams.get(REPORT_FROM_PARAM);
  const to = searchParams.get(REPORT_TO_PARAM);
  const status = searchParams.get(REPORT_STATUS_PARAM);

  if (from) {
    params.set(REPORT_FROM_PARAM, from);
  }

  if (to) {
    params.set(REPORT_TO_PARAM, to);
  }

  if (status) {
    params.set(REPORT_STATUS_PARAM, status);
  }

  return params;
}

export function buildReportsListPath(searchParams: URLSearchParams): string {
  const params = getReportSearchParams(searchParams);
  const query = params.toString();

  return query ? `/team-portal/reports?${query}` : "/team-portal/reports";
}

export function buildClientReportPath(
  clientId: string,
  searchParams: URLSearchParams,
): string {
  const params = getReportSearchParams(searchParams);
  const query = params.toString();

  return query
    ? `/team-portal/reports/${clientId}?${query}`
    : `/team-portal/reports/${clientId}`;
}
