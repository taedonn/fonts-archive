import PostPage from "@/components/layout/postPage";
import { normalizeFontFamily } from "@/libs/common";
import prisma from "@/libs/prisma";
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
      liked_user: true,
      comments: {
        include: { reports: true },
        orderBy: [
          { bundle_id: "desc" },
          { bundle_order: "asc" },
          { comment_id: "desc" },
        ],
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
    fonts = await getFonts(normalizeFontFamily(fontFamily));
  } catch {
    notFound();
  }

  if (!fonts || !fonts[0]) notFound();

  return <PostPage fonts={fonts} />;
}
