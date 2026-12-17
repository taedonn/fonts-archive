import { PrismaClient } from "@/generated/prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const dbUrl = new URL(process.env.DATABASE_URL!);

const caCert = process.env.DATABASE_CA_CERT?.replace(/\\n/g, "\n");
if (!caCert) throw new Error("신뢰할 수 없는 접근입니다.");

// TLS 옵션 (checkServerIdentity는 mariadb 런타임에서 지원하지만 어댑터 타입에는 없어 변수로 전달)
const sslOptions = {
  ca: caCert,
  // 제공된 CA로 서명된 인증서만 허용 (중간자 공격 방지)
  // DB 인증서에 IP SAN이 없어 IP 접속 시 호스트명 검증은 실패하므로 호스트명 검증만 생략
  // 접속 문제 발생 시 DATABASE_SSL_REJECT_UNAUTHORIZED=false 로 임시 해제 가능
  rejectUnauthorized: process.env.DATABASE_SSL_REJECT_UNAUTHORIZED !== "false",
  checkServerIdentity: () => undefined,
};

const adapter = new PrismaMariaDb({
  host: dbUrl.hostname,
  port: Number(dbUrl.port || 3306),
  user: decodeURIComponent(dbUrl.username),
  password: decodeURIComponent(dbUrl.password),
  database: decodeURIComponent(dbUrl.pathname.slice(1)),
  ssl: sslOptions,
  // 서버리스(Vercel)에서는 인스턴스마다 풀이 생성되므로 인스턴스당 접속 수를 제한 (DB max_connections: 75)
  connectionLimit: 3,
  // 필요할 때만 접속을 열고 (기본값은 connectionLimit 만큼 항상 유지)
  minimumIdle: 0,
  // 60초 동안 사용하지 않은 접속은 해제 (초 단위)
  idleTimeout: 60,
});

const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export default prisma;