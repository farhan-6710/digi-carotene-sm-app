const SHARE_PROJECT_PATH = "/share/project";
const SHARE_PLAN_PATH = "/share/plan";
export const INTAKE_FORM_PATH = "/form";

export function buildSharedProjectPath(token) {
  return `${SHARE_PROJECT_PATH}/${token}`;
}

export function buildSharedPlanPath(token) {
  return `${SHARE_PLAN_PATH}/${token}`;
}

export function buildIntakeFormPath(token) {
  return `${INTAKE_FORM_PATH}/${token}`;
}
