import PostPageServerProvider, {
  getFonts,
} from "@/layout/provider/postPageServerProvider";
import { normalizeFontFamily } from "@/libs/common";
import commUtil from "@/utils/commUtil";
import { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{
    fontFamily: string;
  }>;
}): Promise<Metadata> {
  await connection();
  const { fontFamily } = await params;
  const fonts = await getFonts(normalizeFontFamily(fontFamily));

  if (!fonts || !fonts[0]) {
    return {
      title: "폰트를 찾을 수 없습니다 | 폰트 아카이브",
    };
  }

  const font = fonts[0];
  const title = `${font.name} | 폰트 아카이브`;
  const description = `폰트명 ${font.name}. 제작 ${font.source}. 형태 ${
    font.font_type
  }. 조회수 ${commUtil.changeNumberUnit(font.view)}. ${font.license}.`;
  const url = `https://fonts.taedonn.com/post/${encodeURIComponent(
    font.font_family,
  )}`;
  const image = `https://fonts-archive-meta-image.s3.ap-northeast-2.amazonaws.com/${font.font_family.replaceAll(
    " ",
    "",
  )}.png`;

  return {
    title,
    description,
    openGraph: {
      type: "article",
      title,
      description,
      url,
      images: [{ url: image }],
      publishedTime: font.created_at.toISOString(),
      modifiedTime: font.updated_at.toISOString(),
      authors: ["태돈(taedonn)"],
      tags: [
        font.name,
        font.font_family,
        font.font_type,
        font.source,
        "폰트 아카이브",
        "폰트",
        "한글 폰트",
        "웹 폰트",
        "한글 웹 폰트",
        "상업용 무료 폰트",
        "상업용 무료 한글 폰트",
        "CDN",
        "CDN 링크",
        "link",
        "import",
        "font-face",
      ],
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ fontFamily: string }>;
}) {
  return (
    <Suspense>
      <PostPageServerProvider params={params} />;
    </Suspense>
  );
}
