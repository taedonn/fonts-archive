import { requireAdminPage } from "@/libs/auth";
import prisma from "@/libs/prisma";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import AdminNoticesPage from "../../admin/adminNoticesPage";

export default async function AdminNoticesPageServerProvider({
  params,
}: {
  params: Promise<{ noticeId: string }>;
}) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  let notice;

  try {
    await connection();
    await requireAdminPage();
    const { noticeId } = await params;

    if (noticeId) {
      notice = await prisma.fontsNotice.findUnique({
        where: { notice_id: Number(noticeId) },
      });
    } else {
      notFound();
    }
  } catch {
    notFound();
  }

  if (!notice) notFound();

  return <AdminNoticesPage notice={notice} />;
}
