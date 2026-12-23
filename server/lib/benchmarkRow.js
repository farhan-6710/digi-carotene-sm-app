import { toStoredWindow } from "./bestWindows";
import { cleanText } from "./cleanText";
import { isCalendarDate } from "./dates";
import { isFilled } from "./isFilled";
import { KPI_NAMES } from "./learningLevels";

const MODES = ["auto", "manual", "client_target"];
const METHODS = ["top3", "best", "p80"];
const TARGET_NAMES = [...KPI_NAMES, "frequency_min", "frequency_max"];

// Why a period was not used for an automatic benchmark
const EXCLUDED_NAMES = ["learning", "low_volume", "low_spend", "tracking", "before_goal_change"];
const LARGEST_COUNT = 1_000_000;

const isEmpty = (value) => value === undefined || value === null;
const isCount = (value) => Number.isInteger(value) && value >= 0 && value <= LARGEST_COUNT;
const isTarget = (value) => Number.isFinite(value) && value >= 0;
const isWindow = (window) =>
  isCalendarDate(window?.start) && isCalendarDate(window?.end) && window.start <= window.end;

// True for { name: number } with only these names
const isNumbersOf = (names, isNumber, values) =>
  typeof values === "object" &&
  values !== null &&
  Object.entries(values).every(([name, value]) => names.includes(name) && isNumber(value));

// Why this benchmark can't be saved, or null when it can
export function findBenchmarkProblem(body) {
  const { mode, method, values, best_windows = [], excluded = {}, reason, agreed_with, agreed_on } = body;
  if (!MODES.includes(mode)) return "Pick Auto, Manual or Client target.";
  if (mode === "auto" ? !METHODS.includes(method) : !isEmpty(method)) return "Pick a method from the list.";
  if (mode === "manual" && !isFilled(reason)) return "A manual benchmark needs a reason.";

  const counts = [body.window_days, body.lookback_days, body.min_results];
  if (counts.some((count) => !isEmpty(count) && (!isCount(count) || count === 0))) {
    return "The days and the minimum results must be whole numbers above 0.";
  }
  if (!isNumbersOf(TARGET_NAMES, isTarget, values) || !Object.keys(values).length) {
    return "The target values must be numbers.";
  }
  if (values.frequency_min > values.frequency_max) return "The lowest frequency can't be above the highest.";
  if (!Array.isArray(best_windows) || !best_windows.every(isWindow)) return "The best periods are not valid.";
  if (!isCount(body.eligible_windows ?? 0) || !isNumbersOf(EXCLUDED_NAMES, isCount, excluded)) {
    return "The request is not valid.";
  }
  if ([reason, agreed_with].some((text) => !isEmpty(text) && typeof text !== "string")) return "The notes must be text.";
  if (!isEmpty(agreed_on) && !isCalendarDate(agreed_on)) return "Pick a valid date for the agreement.";
  return null;
}

// The columns of a new benchmark that come from the form. Only checked values may come in here
export function toBenchmarkRow(body) {
  return {
    mode: body.mode,
    method: body.method ?? null,
    window_days: body.window_days ?? null,
    lookback_days: body.lookback_days ?? null,
    min_results: body.min_results ?? null,
    values: body.values,
    locked_kpis: [],
    edited_kpis: [],
    best_windows: (body.best_windows ?? []).map(toStoredWindow),
    eligible_windows: body.eligible_windows ?? 0,
    excluded: body.excluded ?? {},
    reason: cleanText(body.reason),
    agreed_with: cleanText(body.agreed_with),
    agreed_on: body.agreed_on ?? null,
    auto_advance: body.auto_advance === true,
    suggest_updates: body.suggest_updates !== false,
  };
}
