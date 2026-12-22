// The HTTP methods of our API
export const REQUEST_TYPE = {
  GET: "get",
  POST: "post",
  PUT: "put",
  DELETE: "delete",
};

// Address of the server. The live build gets VITE_API_URL from GitHub Actions
export const BASE = import.meta.env.VITE_API_URL || "http://localhost:4000";
