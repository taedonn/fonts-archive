import prisma from "@/libs/prisma";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import NoticesPage from "../noticesPage";

export default async function NoticesPageServerProvider() {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  let notices;
  try {
    await connection();
    notices = await prisma.fontsNotice.findMany({
      where: { notice_show_type: true },
      orderBy: { notice_id: "desc" },
    });
  } catch {
    notFound();
  }

  if (!notices || !notices[0]) notFound();

  return <NoticesPage notices={notices} />;
}
