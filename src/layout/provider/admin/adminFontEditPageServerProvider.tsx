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
  let font;

  try {
    await connection();
    const { code } = await searchParams;

    if (code) {
      font = await prisma.fonts.findUnique({
        where: { code: Number(code) },
      });
    }
  } catch {}

  return <AdminFontEditPage font={font} />;
}
