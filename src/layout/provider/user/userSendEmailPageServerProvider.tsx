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
    const { token = "" } = await searchParams;

    user = await prisma.fontsUser.findFirst({
      where: { user_email_token: token },
    });
  } catch {
    notFound();
  }

  if (!user) notFound();

  return <UserSendEmailPage user={user} />;
}
