import { getDeviceTypeServer } from "@/libs/common";
import Footer from "@/modules/footer";
import ToTop from "@/modules/toTop";
import { cookies, headers } from "next/headers";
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
  // 헤더
  const headersList = await headers();
  // 경로
  const pathname = headersList.get("x-pathname");
  // 메인 페이지 여부
  const isMain = pathname === "/";
  // 기기
  const deviceType = getDeviceTypeServer(headersList);
  // 쿠키
  const cookieStore = await cookies();
  // 컬러
  const theme = cookieStore.get("theme")?.value;

  return (
    <>
      <Header deviceType={deviceType} theme={theme} />
      {children}
      {!isMain && <Footer />}
      <ToTop />
    </>
  );
}
