import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: env("DATABASE_URL"),
    // 섀도 DB는 로컬 migrate dev 에서만 필요 (배포/빌드 환경에서는 없어도 됨)
    shadowDatabaseUrl: process.env.SHADOW_DATABASE_URL,
  },
});