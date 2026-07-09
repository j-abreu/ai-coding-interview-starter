import path from "node:path";
import process from "node:process";
import { defineConfig } from "prisma/config";

try {
  process.loadEnvFile(path.join(__dirname, ".env"));
} catch {
  // .env is optional in some environments (e.g. CI with real env vars set)
}

export default defineConfig({
  schema: path.join("prisma", "schema.prisma"),
  migrations: {
    seed: "tsx prisma/seed.ts",
  },
});
