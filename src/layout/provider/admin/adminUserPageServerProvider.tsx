import { requireAdminPage } from "@/libs/auth";
import prisma from "@/libs/prisma";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import AdminUserPage from "../../admin/adminUserPage";

export default async function AdminUserPageServerProvider({
  params,
}: {
  params: Promise<{ userNo: string }>;
}) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  let user;

  try {
    await connection();
    await requireAdminPage();
    const { userNo } = await params;

    if (userNo) {
      user = await prisma.fontsUser.findUnique({
        where: { user_no: Number(userNo) },
      });
    } else {
      notFound();
    }
  } catch {
    notFound();
  }

  if (!user) notFound();

  return <AdminUserPage user={user} />;
}
