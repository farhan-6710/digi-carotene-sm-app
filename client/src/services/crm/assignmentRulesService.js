import axios from "axios";

import { API_URL } from "@/constants/API";

// Get the rules that give new leads an owner, the first one to check on top
export async function fetchAssignmentRules() {
  const res = await axios({ url: API_URL.GET_ASSIGNMENT_RULES.url, method: API_URL.GET_ASSIGNMENT_RULES.type });
  return res.data;
}

// Add a rule. It is checked last
export async function createAssignmentRule(data) {
  const res = await axios({
    url: API_URL.CREATE_ASSIGNMENT_RULE.url,
    method: API_URL.CREATE_ASSIGNMENT_RULE.type,
    data,
  });
  return res.data;
}

// Change a rule
export async function updateAssignmentRule(id, data) {
  const res = await axios({
    url: `${API_URL.UPDATE_ASSIGNMENT_RULE.url}/${id}`,
    method: API_URL.UPDATE_ASSIGNMENT_RULE.type,
    data,
  });
  return res.data;
}

// Save the order in which the rules are checked: { ids }
export async function updateAssignmentRuleOrder(data) {
  const res = await axios({
    url: API_URL.UPDATE_ASSIGNMENT_RULE_ORDER.url,
    method: API_URL.UPDATE_ASSIGNMENT_RULE_ORDER.type,
    data,
  });
  return res.data;
}

// Switch a rule on or off
export async function updateAssignmentRuleStatus(id, active) {
  const res = await axios({
    url: `${API_URL.UPDATE_ASSIGNMENT_RULE_STATUS.url}/${id}/status`,
    method: API_URL.UPDATE_ASSIGNMENT_RULE_STATUS.type,
    data: { active },
  });
  return res.data;
}

// Delete a rule
export async function deleteAssignmentRule(id) {
  const res = await axios({
    url: `${API_URL.DELETE_ASSIGNMENT_RULE.url}/${id}`,
    method: API_URL.DELETE_ASSIGNMENT_RULE.type,
  });
  return res.data;
}
