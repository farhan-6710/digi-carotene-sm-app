import { rateLimit } from "express-rate-limit";

const FIFTEEN_MINUTES = 15 * 60 * 1000;
const message = { error: "Too many tries. Wait a few minutes and try again." };

// Sign-in routes: slows down someone who is guessing passwords. Counted per address
export const loginLimit = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message,
});

// Renewing a login happens by itself, about once an hour in every browser. A whole office shares
// one address, so it has its own, much higher limit
export const refreshLimit = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 1000,
  standardHeaders: true,
  legacyHeaders: false,
  message,
});

// Opening a share link needs no login. A client's whole team can share one address, so normal use never gets here
export const shareLimit = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message,
});
