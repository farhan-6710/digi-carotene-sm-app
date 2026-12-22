import { BASE, REQUEST_TYPE } from "@/constants/apiBase";

// Addresses for chat, notifications and to-dos
export const MESSAGES_API = {
  // The chat of a social media project
  GET_PROJECT_MESSAGES: { url: `${BASE}/messages`, type: REQUEST_TYPE.GET },
  CREATE_PROJECT_MESSAGE: { url: `${BASE}/messages`, type: REQUEST_TYPE.POST },
  UPDATE_PROJECT_MESSAGE: { url: `${BASE}/messages`, type: REQUEST_TYPE.PUT },
  DELETE_PROJECT_MESSAGE: { url: `${BASE}/messages`, type: REQUEST_TYPE.DELETE },

  // The chat window behind the header icon
  GET_CHATS: { url: `${BASE}/chats`, type: REQUEST_TYPE.GET },

  // Notifications
  GET_NOTIFICATIONS: { url: `${BASE}/notifications`, type: REQUEST_TYPE.GET },
  GET_NOTIFICATIONS_COUNT: { url: `${BASE}/notifications/count`, type: REQUEST_TYPE.GET },
  CREATE_NOTIFICATIONS: { url: `${BASE}/notifications`, type: REQUEST_TYPE.POST },
  MARK_NOTIFICATION_READ: { url: `${BASE}/notifications`, type: REQUEST_TYPE.PUT },

  // To-dos
  GET_TODOS: { url: `${BASE}/todos`, type: REQUEST_TYPE.GET },
  CREATE_TODO: { url: `${BASE}/todos`, type: REQUEST_TYPE.POST },
  UPDATE_TODO: { url: `${BASE}/todos`, type: REQUEST_TYPE.PUT },
  DELETE_TODO: { url: `${BASE}/todos`, type: REQUEST_TYPE.DELETE },
};
