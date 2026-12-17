import { requireAdminPage } from "@/libs/auth";
import prisma from "@/libs/prisma";
import { connection } from "next/server";
import AdminFontEditPage from "../../admin/adminFontEditPage";

export default async function AdminFontEditPageServerProvider({
  searchParams,
}: {
  searchParams: Promise<{
    code?: string;
  }>;
}) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  await connection();
  // 관리자 권한 확인 (아래 catch에서 notFound가 무시되지 않도록 try 밖에서 확인)
  await requireAdminPage();

  let font;

  try {
    const { code } = await searchParams;

    if (code) {
      font = await prisma.fonts.findUnique({
        where: { code: Number(code) },
      });
    }
  } catch {}

  return <AdminFontEditPage font={font} />;
}
