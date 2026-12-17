import prisma from "@/libs/prisma";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import ConfirmPage from "../confirmPage";

export default async function ConfirmPageServerProvider({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  let user;
  try {
    await connection();
    const { token } = await searchParams;

    // 토큰이 없으면 where 조건이 사라져 임의 유저가 조회되므로 반드시 검증
    if (typeof token !== "string" || token.trim() === "") notFound();

    user = await prisma.fontsUser.findFirst({
      select: {
        user_email_token: true,
        user_name: true,
        user_id: true,
        created_at: true,
      },
      where: {
        user_email_token: token,
        auth: "credentials",
      },
    });
  } catch {
    notFound();
  }

  if (!user) notFound();

  return <ConfirmPage user={user} />;
}
