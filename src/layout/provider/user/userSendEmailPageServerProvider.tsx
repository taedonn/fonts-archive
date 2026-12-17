import prisma from "@/libs/prisma";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import UserSendEmailPage from "../../user/userSendEmailPage";

export default async function UserSendEmailPageServerProvider({
  searchParams,
}: {
  searchParams: Promise<{
    token?: string;
  }>;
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

    // 빈 토큰은 OAuth 유저(user_email_token: "")와 일치하므로 반드시 검증
    if (typeof token !== "string" || token.trim() === "") notFound();

    user = await prisma.fontsUser.findFirst({
      select: {
        user_email_token: true,
        user_name: true,
        user_id: true,
      },
      where: {
        user_email_token: token,
        user_email_confirm: false,
        auth: "credentials",
      },
    });
  } catch {
    notFound();
  }

  if (!user) notFound();

  return <UserSendEmailPage user={user} />;
}
