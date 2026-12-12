import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    // `server-only` throws outside the Next.js server build; stub it for unit tests.
    alias: { "server-only": fileURLToPath(new URL("./tests/helpers/empty.ts", import.meta.url)) },
  },
});
