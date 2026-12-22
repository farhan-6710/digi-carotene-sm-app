import axios from "axios";

import { API_URL } from "@/constants/API";

// Get the shoots: all for the team, for a client their own
export async function fetchShootBookings() {
  const res = await axios({ url: API_URL.GET_SHOOT_BOOKINGS.url, method: API_URL.GET_SHOOT_BOOKINGS.type });
  return res.data;
}

// Get the times that are already taken, for the booking calendar: [{ date, start, end }]
export async function fetchShootBusySlots() {
  const res = await axios({ url: API_URL.GET_SHOOT_BUSY_SLOTS.url, method: API_URL.GET_SHOOT_BUSY_SLOTS.type });
  return res.data;
}

// Book a shoot for the signed-in client
export async function createShootBooking(data) {
  const res = await axios({ url: API_URL.CREATE_SHOOT_BOOKING.url, method: API_URL.CREATE_SHOOT_BOOKING.type, data });
  return res.data;
}

// Change the time and notes of a shoot
export async function updateShootBooking(id, data) {
  const res = await axios({
    url: `${API_URL.UPDATE_SHOOT_BOOKING.url}/${id}`,
    method: API_URL.UPDATE_SHOOT_BOOKING.type,
    data,
  });
  return res.data;
}

// Mark a shoot as completed or cancelled
export async function updateShootBookingStatus(id, status) {
  const res = await axios({
    url: `${API_URL.UPDATE_SHOOT_BOOKING_STATUS.url}/${id}/status`,
    method: API_URL.UPDATE_SHOOT_BOOKING_STATUS.type,
    data: { status },
  });
  return res.data;
}

// Delete a shoot
export async function deleteShootBooking(id) {
  const res = await axios({
    url: `${API_URL.DELETE_SHOOT_BOOKING.url}/${id}`,
    method: API_URL.DELETE_SHOOT_BOOKING.type,
  });
  return res.data;
}
