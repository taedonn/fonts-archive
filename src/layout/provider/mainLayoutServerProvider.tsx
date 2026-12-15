import { authOptions } from "@/libs/auth";
import { getDeviceTypeServer } from "@/libs/common";
import Footer from "@/modules/footer";
import ToTop from "@/modules/toTop";
import { getServerSession } from "next-auth";
import { cookies, headers } from "next/headers";
import { connection } from "next/server";
import Header from "../../modules/header";

export default async function MainLayoutServerProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  await connection();
  // 헤더
  const headersList = await headers();
  // 기기
  const deviceType = getDeviceTypeServer(headersList);
  // 쿠키
  const cookieStore = await cookies();
  // 컬러
  const theme = cookieStore.get("theme")?.value;
  // 세션
  const session = await getServerSession(authOptions);
  // 유저
  const user = session?.user as ISessionUser | undefined;

  return (
    <>
      <Header deviceType={deviceType} theme={theme} user={user} />
      {children}
      <Footer />
      <ToTop />
    </>
  );
}
