import prisma from "@/libs/prisma";
import { authOptions } from "@/pages/api/auth/[...nextauth]";
import { getServerSession } from "next-auth/next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import UserInfoPage from "../userInfoPage";

export default async function UserInfoPageServerProvider() {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  let user;
  try {
    await connection();
    const session = await getServerSession(authOptions);
    if (!session || !session.user) notFound();
    const sessionUser = session.user as ISessionUser;
    user = await prisma.fontsUser.findFirst({
      where: {
        user_id: sessionUser.email,
        auth: sessionUser.provider,
      },
    });
  } catch {
    notFound();
  }

  if (!user) notFound();

  return <UserInfoPage user={user} />;
}
