import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

// Hides a text that we have to store, such as the Meta key of an organisation, and reads it again.
// Whoever sees only the database can't read it: that also needs ORGANISATION_KEYS_SECRET

const METHOD = "aes-256-gcm";
const START_BYTES = 12;
const SEAL_BYTES = 16;

// Our secret from the environment. Without a good one only this fails, and the reason is in the log
function getSecret() {
  const secret = process.env.ORGANISATION_KEYS_SECRET ?? "";
  if (!/^[0-9a-f]{64}$/i.test(secret)) {
    throw new Error("ORGANISATION_KEYS_SECRET is missing or is not 64 hex characters (openssl rand -hex 32).");
  }
  return Buffer.from(secret, "hex");
}

// The random start makes the same text look different every time. The seal shows later if someone changed it, and holds the
// id of the organisation, so the text can be read only together with that id
export function encryptText(text, organisationId) {
  const start = randomBytes(START_BYTES);
  const cipher = createCipheriv(METHOD, getSecret(), start, { authTagLength: SEAL_BYTES });
  cipher.setAAD(Buffer.from(organisationId));
  const hidden = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  return Buffer.concat([start, cipher.getAuthTag(), hidden]).toString("base64");
}

// The text again. Null when it was changed, or was encrypted with another secret or for another organisation
export function decryptText(encrypted, organisationId) {
  const secret = getSecret();
  const bytes = Buffer.from(encrypted, "base64");
  try {
    const decipher = createDecipheriv(METHOD, secret, bytes.subarray(0, START_BYTES), { authTagLength: SEAL_BYTES });
    decipher.setAAD(Buffer.from(organisationId));
    decipher.setAuthTag(bytes.subarray(START_BYTES, START_BYTES + SEAL_BYTES));
    return decipher.update(bytes.subarray(START_BYTES + SEAL_BYTES), undefined, "utf8") + decipher.final("utf8");
  } catch {
    console.error("A stored key could not be decrypted. Was ORGANISATION_KEYS_SECRET changed?");
    return null;
  }
}
