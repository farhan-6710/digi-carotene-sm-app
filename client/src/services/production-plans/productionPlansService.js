import axios from "axios";

import { API_URL } from "@/constants/API";

// Get the production plans of the signed-in user: all for an admin, else those they manage, shoot or work on
export async function fetchProductionPlans() {
  const res = await axios({ url: API_URL.GET_PRODUCTION_PLANS.url, method: API_URL.GET_PRODUCTION_PLANS.type });
  return res.data;
}

// Get the production plans of a client
export async function fetchProductionPlansByClientId(clientId) {
  const res = await axios({
    url: API_URL.GET_PRODUCTION_PLANS.url,
    method: API_URL.GET_PRODUCTION_PLANS.type,
    params: { client_id: clientId },
  });
  return res.data;
}

// Get one plan with its contents. Null when it does not exist or the user may not see it
export async function fetchProductionPlanById(id) {
  try {
    const res = await axios({
      url: `${API_URL.GET_PRODUCTION_PLAN.url}/${id}`,
      method: API_URL.GET_PRODUCTION_PLAN.type,
    });
    return res.data;
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

// Add a plan
export async function createProductionPlan(data) {
  const res = await axios({
    url: API_URL.CREATE_PRODUCTION_PLAN.url,
    method: API_URL.CREATE_PRODUCTION_PLAN.type,
    data,
  });
  return res.data;
}

// Change a plan
export async function updateProductionPlan(id, data) {
  const res = await axios({
    url: `${API_URL.UPDATE_PRODUCTION_PLAN.url}/${id}`,
    method: API_URL.UPDATE_PRODUCTION_PLAN.type,
    data,
  });
  return res.data;
}

// Delete a plan with its contents
export async function deleteProductionPlan(id) {
  const res = await axios({
    url: `${API_URL.DELETE_PRODUCTION_PLAN.url}/${id}`,
    method: API_URL.DELETE_PRODUCTION_PLAN.type,
  });
  return res.data;
}

// Delete several plans at once
export async function deleteProductionPlansByIds(ids) {
  const res = await axios({
    url: API_URL.DELETE_PRODUCTION_PLAN.url,
    method: API_URL.DELETE_PRODUCTION_PLAN.type,
    data: { ids },
  });
  return res.data;
}
