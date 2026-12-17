import { requireAdminPage } from "@/libs/auth";
import { connection } from "next/server";

export default async function AdminLayoutServerProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  await connection();
  // 관리자 권한 확인 (각 페이지 Provider에서도 동일하게 확인)
  await requireAdminPage();

  return <>{children}</>;
}
