import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import Script from "next/script";
import NextNProgress from "nextjs-progressbar";

const metaDesc =
  "폰트 아카이브는 다양한 글꼴을 수집하고 제공하는 플랫폼으로, 특히 상업적 목적으로 사용할 수 있는 폰트를 중심으로 구성되어 있습니다. 이 프로젝트의 목적은 디자이너와 개발자들이 필요로 하는 다양한 글꼴을 손쉽게 찾고 활용할 수 있도록 돕는 것으로, 사용자는 폰트 아카이브를 통해 개성 있는 서체를 탐색하고 다운로드하여, 브랜드 아이덴티티를 강화하거나 프로젝트에 적합한 스타일을 부여할 수 있습니다.";
const metaImage =
  "https://fonts-archive.s3.ap-northeast-2.amazonaws.com/meta_image.png";

export const metadata: Metadata = {
  title: "폰트 아카이브 | 상업용 무료 한글 폰트 저장소",
  description: metaDesc,
  openGraph: {
    type: "website",
    title: "폰트 아카이브 | 상업용 무료 한글 폰트 저장소",
    description: metaDesc,
    images: metaImage,
    locale: "ko_KR",
    url: "https://fonts.taedonn.com",
  },
  twitter: {
    card: "summary_large_image",
    title: "폰트 아카이브 | 상업용 무료 한글 폰트 저장소",
    description: metaDesc,
    images: metaImage,
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  // 리엑트 쿼리 클라이언트
  const queryClient = new QueryClient();
  // 쿠키
  const cookieStore = await cookies();
  // 컬러
  const theme = cookieStore.get("theme")?.value;

  return (
    <html
      lang="ko"
      className={`${theme === "dark" ? "dark" : ""}`}
      data-color-scheme={theme === "dark" ? "dark" : "light"}
    >
      <head>
        {/* Icons */}
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
          type="text/css"
        />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/bootstrap-icons/1.11.3/font/bootstrap-icons.min.css"
          type="text/css"
        />

        {/* Naver Site Verification */}
        <meta
          name="naver-site-verification"
          content="024c9dabcc1f9744c1804786ed5ed6b481391f3a"
        />

        {/* Google AdSense */}
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7819549426971576"
          crossOrigin="anonymous"
        />

        {/* Google Analytics */}
        <Script
          async
          src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID}`}
        />
      </head>
      <body className="font-sans absolute w-full min-h-full">
        <QueryClientProvider client={queryClient}>
          {/* Progress bar */}
          <NextNProgress
            color={theme === "dark" ? "#8AB4F8" : "#1B73E7"}
            options={{ showSpinner: false }}
            transformCSS={(css) => {
              return (
                <style>{css + `#nprogress .peg { box-shadow: none; }`}</style>
              );
            }}
          />
          {/* framer-motion */}
          <AnimatePresence
            mode="wait"
            onExitComplete={() => window.scrollTo(0, 0)}
          >
            {children}
          </AnimatePresence>
        </QueryClientProvider>
      </body>
    </html>
  );
}
