import { createHash } from "node:crypto";

import { ipKeyGenerator, rateLimit } from "express-rate-limit";

import { cleanEmail } from "./cleanText";

const FIFTEEN_MINUTES = 15 * 60 * 1000;
const message = { error: "Too many tries. Wait a few minutes and try again." };

// The address of the visitor. Cloudflare stands in front of our host and always sets this header itself.
// It is only missing on a developer's computer
const getVisitorAddress = (req) => ipKeyGenerator(req.headers["cf-connecting-ip"] ?? req.ip);

// Sign-in routes: slows down someone who is guessing passwords. Counted per address
export const loginLimit = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: getVisitorAddress,
  message,
});

// Wrong passwords for one email, from any address. Without an email the sign-in is refused anyway.
// Counted by a hash, so a very long text takes no space
export const emailTriesLimit = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => !cleanEmail(req.body.email),
  keyGenerator: (req) => createHash("sha256").update(cleanEmail(req.body.email)).digest("hex"),
  skipSuccessfulRequests: true,
  message,
});

// Renewing a login happens by itself, about once an hour in every browser. A whole office shares
// one address, so it has its own, much higher limit
export const refreshLimit = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 1000,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: getVisitorAddress,
  message,
});

// Opening a share link needs no login. A client's whole team can share one address, so normal use never gets here
export const shareLimit = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: getVisitorAddress,
  message,
});

// Sending the public form of an organisation, which makes a lead. Counted per address
export const formLimit = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: getVisitorAddress,
  message,
});

// Questions to Pulse, because everyone in an organisation shares the quota of its Gemini key. Counted per signed-in user, not per address
export const assistantLimit = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (_req, res) => res.locals.userId,
  message: { error: "You asked a lot of questions in a short time. Wait a few minutes and try again." },
});

// Emails that a person sends: meeting invites, portal invites and client reports together. Resend's free plan stops at
// 100 a day. Counted per signed-in user. A meeting without attendees sends nothing, so it does not count
export const emailLimit = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (_req, res) => res.locals.userId,
  skip: (req) => req.body?.attendee_ids?.length === 0,
  message: {
    error: "You sent a lot of emails in a short time, so nothing was saved or sent. Wait a few minutes and try again.",
  },
});

// Creating an organisation. A person needs it once, so this only stops a script. Counted per signed-in user
export const organisationLimit = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (_req, res) => res.locals.userId,
  message,
});
