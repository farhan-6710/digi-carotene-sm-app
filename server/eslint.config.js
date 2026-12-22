import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import globals from "globals";

export default defineConfig([
  {
    files: ["**/*.js"],
    extends: [js.configs.recommended],
    languageOptions: { globals: globals.node },
    rules: {
      "no-var": "error",
      "prefer-const": "error",
      // Express knows an error handler by its four arguments, so unused ones start with "_"
      "no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
    },
  },
  {
    // docs/RULES.md: hard limit of 120 lines per source file.
    files: ["**/*.js"],
    ignores: ["test/**"],
    rules: { "max-lines": ["error", { max: 120 }] },
  },
]);
