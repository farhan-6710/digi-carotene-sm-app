import { cleanText } from "../cleanText";
import { isCodeLink } from "../isCodeLink";
import { findProjectProblem, toProjectColumns } from "./projectColumns";

const STATUSES = ["active", "inactive", "completed"];

// Why this project can't be saved, or null when it can
export function findDevProjectProblem(body) {
  const { status, repo_url, staging_url, production_url } = body;
  if (!STATUSES.includes(status)) return "Pick a status from the list.";
  if ([repo_url, staging_url, production_url].some(isCodeLink)) return "Enter a valid web address.";
  return findProjectProblem(body);
}

// The columns to save
export const toDevProjectColumns = (body) => ({
  ...toProjectColumns(body),
  description: cleanText(body.description),
  repo_url: cleanText(body.repo_url),
  staging_url: cleanText(body.staging_url),
  production_url: cleanText(body.production_url),
  status: body.status,
});
