import RootLayoutServerProvider from "@/components/layout/provider/rootLayoutServerProvider";
import type { Metadata } from "next";
import { Suspense } from "react";
import "../styles/globals.css";

const metaTitle = "폰트 아카이브 | 상업용 무료 한글 폰트 저장소";
const metaDesc =
  "폰트 아카이브는 다양한 글꼴을 수집하고 제공하는 플랫폼으로, 특히 상업적 목적으로 사용할 수 있는 폰트를 중심으로 구성되어 있습니다. 이 프로젝트의 목적은 디자이너와 개발자들이 필요로 하는 다양한 글꼴을 손쉽게 찾고 활용할 수 있도록 돕는 것으로, 사용자는 폰트 아카이브를 통해 개성 있는 서체를 탐색하고 다운로드하여, 브랜드 아이덴티티를 강화하거나 프로젝트에 적합한 스타일을 부여할 수 있습니다.";
const metaImage =
  "https://fonts-archive.s3.ap-northeast-2.amazonaws.com/meta_image.png";

export const metadata: Metadata = {
  title: metaTitle,
  description: metaDesc,
  openGraph: {
    type: "website",
    title: metaTitle,
    description: metaDesc,
    images: [{ url: metaImage }],
    locale: "ko_KR",
    url: "https://fonts.taedonn.com",
  },
  twitter: {
    card: "summary_large_image",
    title: metaTitle,
    description: metaDesc,
    images: [{ url: metaImage }],
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense>
      <RootLayoutServerProvider children={children} />
    </Suspense>
  );
}
