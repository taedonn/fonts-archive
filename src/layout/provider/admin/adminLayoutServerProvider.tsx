import { authOptions } from "@/libs/auth";
import { getServerSession } from "next-auth";
import { notFound } from "next/navigation";
import { connection } from "next/server";

export default async function AdminLayoutServerProvider({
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
  // 세션
  const session = await getServerSession(authOptions);
  // 유저
  const user = session?.user as ISessionUser | undefined;

  if (!user || user.id !== 1) {
    notFound();
  }

  return <>{children}</>;
}
