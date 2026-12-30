import { createRemoteJWKSet, errors, jwtVerify } from "jose";

import { SUPABASE_URL } from "../supabase";

// Supabase signs every login token. These are its public keys to check them with
const keys = createRemoteJWKSet(new URL(`${SUPABASE_URL}/auth/v1/.well-known/jwks.json`));

// The user's id from a login token, or null when the token is bad or old.
// Anything else, such as Supabase being down, throws
export async function verifyLogin(token) {
  try {
    const { payload } = await jwtVerify(token, keys, {
      issuer: `${SUPABASE_URL}/auth/v1`,
      audience: "authenticated",
      requiredClaims: ["sub", "exp"],
    });
    return payload.sub;
  } catch (error) {
    // jose uses its plain JOSEError and JWKSTimeout when the keys could not be loaded
    const couldNotLoadKeys = error instanceof errors.JWKSTimeout || error.code === "ERR_JOSE_GENERIC";
    if (error instanceof errors.JOSEError && !couldNotLoadKeys) return null;
    throw error;
  }
}
