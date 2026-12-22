// The web addresses of our own app
export const CLIENT_ORIGINS = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());

// True for a page of our own app. Email links and Google may only return there.
// The "/" matters: "https://our-app.in.other.com" also starts with our address
export function isOwnAddress(address) {
  return CLIENT_ORIGINS.some((origin) => address === origin || String(address).startsWith(`${origin}/`));
}
