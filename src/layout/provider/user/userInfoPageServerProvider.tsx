import { authOptions } from "@/libs/auth";
import prisma from "@/libs/prisma";
import { getServerSession } from "next-auth/next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import UserInfoPage from "../../user/userInfoPage";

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
      // 클라이언트로 전달되므로 화면에 필요한 필드만 조회 (비밀번호 해시, 인증 토큰 제외)
      select: {
        user_name: true,
        user_id: true,
        auth: true,
        profile_img: true,
        public_img: true,
        protected: true,
        created_at: true,
        updated_at: true,
      },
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
