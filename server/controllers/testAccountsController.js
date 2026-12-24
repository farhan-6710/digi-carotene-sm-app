import { callAuth, toSession } from "../lib/supabaseAuth";

const OWN_COMPUTER = ["127.0.0.1", "::1", "::ffff:127.0.0.1"];

// The test logins from server/.env, one on each line: name | email | password
function readTestAccounts() {
  return (process.env.TEST_ACCOUNTS || "")
    .split("\n")
    .map((line) => line.split("|").map((part) => part.trim()))
    .filter((parts) => parts.length === 3)
    .map(([name, email, password]) => ({ name, email, password }));
}

// These routes sign in without a password, on the live database. They exist only in development, and only for the
// computer the server runs on: not for someone else on the same Wi-Fi
export function requireDevelopment(req, res, next) {
  if (process.env.APP_ENV === "development" && OWN_COMPUTER.includes(req.socket.remoteAddress)) return next();
  res.status(404).json({ error: "Test accounts are off. Set APP_ENV and TEST_ACCOUNTS in server/.env." });
}

// Get the names of the test accounts. Emails and passwords stay on the server
export function getTestAccounts(_req, res) {
  res.json(readTestAccounts().map(({ name }) => ({ name })));
}

// Sign in as a test account
export async function loginTestAccount(req, res) {
  const account = readTestAccounts().find(({ name }) => name === req.body.name);
  if (!account) return res.status(404).json({ error: "This test account is not in server/.env." });

  const { email, password } = account;
  res.json(toSession(await callAuth("/token?grant_type=password", { data: { email, password } })));
}
