import { defineConfig } from "vitest/config";

export default defineConfig({
  // The tests never read .env and never call the real Supabase. These values are made up
  envDir: false,
  test: {
    include: ["test/**/*.test.js"],
    env: {
      SUPABASE_URL: "https://supabase.test",
      SUPABASE_PUBLISHABLE_KEY: "test-key",
      CLIENT_ORIGIN: "http://localhost:5173, https://digicarotene.in",
    },
  },
});
