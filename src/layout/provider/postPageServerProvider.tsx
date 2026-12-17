import PostPage from "@/layout/postPage";
import { getDeviceTypeServer } from "@/libs/common";
import { COMMENT_ORDER_BY, PUBLIC_COMMENT_OMIT, PUBLIC_LIKED_SELECT, PUBLIC_REPORT_SELECT } from "@/libs/comment";
import prisma from "@/libs/prisma";
import commUtil from "@/utils/commUtil";
import { cookies, headers } from "next/headers";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";

// 폰트 정보 조회 함수 (캐싱으로 중복 방지)
export const getFonts = cache(async (fontFamily: string) => {
  const fonts = await prisma.fonts.findMany({
    where: {
      font_family: fontFamily,
      show_type: true,
    },
    include: {
      liked_user: { select: PUBLIC_LIKED_SELECT },
      comments: {
        where: { is_deleted: false },
        omit: PUBLIC_COMMENT_OMIT,
        include: { reports: { select: PUBLIC_REPORT_SELECT } },
        orderBy: COMMENT_ORDER_BY,
      },
    },
  });
  return fonts;
});

export default async function PostPageServerProvider({
  params,
}: {
  params: Promise<{ fontFamily: string }>;
}) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  let fonts;
  try {
    await connection();
    const { fontFamily } = await params;
    fonts = await getFonts(commUtil.normalizeFontFamily(fontFamily));
  } catch {
    notFound();
  }

  if (!fonts || !fonts[0]) notFound();

  // 기기
  const deviceType = getDeviceTypeServer(await headers());
  // 컬러 테마
  const initialTheme =
    (await cookies()).get("theme")?.value === "dark" ? "dark" : "light";

  return (
    <PostPage
      fonts={fonts}
      deviceType={deviceType}
      initialTheme={initialTheme}
    />
  );
}
