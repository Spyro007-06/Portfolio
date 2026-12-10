import js from "@eslint/js";
import tseslint from "typescript-eslint";
import globals from "globals";

export default tseslint.config(
  { ignores: ["dist/**", ".astro/**", "node_modules/**", "test-results/**", "playwright-report/**", "design/**"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  { languageOptions: { globals: { ...globals.browser, ...globals.node } } },
  { files: ["tests/**"], rules: { "@typescript-eslint/no-explicit-any": "off" } },
);
