import axios from "axios";

import { API_URL } from "@/constants/API";

// Get the signed-in member's own to-dos, the first deadline on top
export async function fetchTodos() {
  const res = await axios({ url: API_URL.GET_TODOS.url, method: API_URL.GET_TODOS.type });
  return res.data;
}

// Add a to-do
export async function createTodo(data) {
  const res = await axios({ url: API_URL.CREATE_TODO.url, method: API_URL.CREATE_TODO.type, data });
  return res.data;
}

// Change a to-do
export async function updateTodo(id, data) {
  const res = await axios({ url: `${API_URL.UPDATE_TODO.url}/${id}`, method: API_URL.UPDATE_TODO.type, data });
  return res.data;
}

// Delete a to-do
export async function deleteTodo(id) {
  const res = await axios({ url: `${API_URL.DELETE_TODO.url}/${id}`, method: API_URL.DELETE_TODO.type });
  return res.data;
}
