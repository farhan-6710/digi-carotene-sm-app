import { BASE, REQUEST_TYPE } from "@/constants/apiBase";

// Addresses for production plans and shoot bookings
export const PRODUCTION_API = {
  // Production plans, their contents and who works on them
  GET_PRODUCTION_PLANS: { url: `${BASE}/production-plans`, type: REQUEST_TYPE.GET },
  GET_PRODUCTION_PLAN: { url: `${BASE}/production-plans`, type: REQUEST_TYPE.GET },
  CREATE_PRODUCTION_PLAN: { url: `${BASE}/production-plans`, type: REQUEST_TYPE.POST },
  UPDATE_PRODUCTION_PLAN: { url: `${BASE}/production-plans`, type: REQUEST_TYPE.PUT },
  DELETE_PRODUCTION_PLAN: { url: `${BASE}/production-plans`, type: REQUEST_TYPE.DELETE },
  CREATE_PLAN_CONTENT: { url: `${BASE}/production-plans`, type: REQUEST_TYPE.POST },
  UPDATE_PLAN_CONTENT: { url: `${BASE}/production-plans/contents`, type: REQUEST_TYPE.PUT },
  UPDATE_PLAN_CONTENT_ORDER: { url: `${BASE}/production-plans/contents/order`, type: REQUEST_TYPE.PUT },
  DELETE_PLAN_CONTENT: { url: `${BASE}/production-plans/contents`, type: REQUEST_TYPE.DELETE },
  MOVE_PLAN_CONTENT_TO_POST: { url: `${BASE}/production-plans/contents`, type: REQUEST_TYPE.POST },
  GET_TEAM_MEMBER_PLANS: { url: `${BASE}/team-members`, type: REQUEST_TYPE.GET },
  CREATE_PLAN_ASSIGNMENT: { url: `${BASE}/production-plans/assignments`, type: REQUEST_TYPE.POST },
  END_PLAN_ASSIGNMENT: { url: `${BASE}/production-plans/assignments`, type: REQUEST_TYPE.DELETE },

  // Shoot bookings
  GET_SHOOT_BOOKINGS: { url: `${BASE}/shoot-bookings`, type: REQUEST_TYPE.GET },
  GET_SHOOT_BUSY_SLOTS: { url: `${BASE}/shoot-bookings/busy-slots`, type: REQUEST_TYPE.GET },
  CREATE_SHOOT_BOOKING: { url: `${BASE}/shoot-bookings`, type: REQUEST_TYPE.POST },
  UPDATE_SHOOT_BOOKING: { url: `${BASE}/shoot-bookings`, type: REQUEST_TYPE.PUT },
  UPDATE_SHOOT_BOOKING_STATUS: { url: `${BASE}/shoot-bookings`, type: REQUEST_TYPE.PUT },
  DELETE_SHOOT_BOOKING: { url: `${BASE}/shoot-bookings`, type: REQUEST_TYPE.DELETE },
};
