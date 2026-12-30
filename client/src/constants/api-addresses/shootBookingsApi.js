import { BASE, REQUEST_TYPE } from "@/constants/apiBase";

// Addresses for shoot bookings
export const SHOOT_BOOKINGS_API = {
  GET_SHOOT_BOOKINGS: { url: `${BASE}/shoot-bookings`, type: REQUEST_TYPE.GET },
  GET_TEAM_SHOOTS: { url: `${BASE}/shoot-bookings/team`, type: REQUEST_TYPE.GET },
  GET_SHOOT_BUSY_SLOTS: { url: `${BASE}/shoot-bookings/busy-slots`, type: REQUEST_TYPE.GET },
  CREATE_SHOOT_BOOKING: { url: `${BASE}/shoot-bookings`, type: REQUEST_TYPE.POST },
  UPDATE_SHOOT_BOOKING: { url: `${BASE}/shoot-bookings`, type: REQUEST_TYPE.PUT },
  UPDATE_SHOOT_BOOKING_STATUS: { url: `${BASE}/shoot-bookings`, type: REQUEST_TYPE.PUT },
  DELETE_SHOOT_BOOKING: { url: `${BASE}/shoot-bookings`, type: REQUEST_TYPE.DELETE },
};
