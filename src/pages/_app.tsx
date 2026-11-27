// 서버로 요청이 들어왔을 때 가장 먼저 실행되는 component

// react
import { useEffect, useState } from "react";

// next
import type { AppProps } from "next/app";
import { useRouter } from "next/router";

// next-auth
import { SessionProvider } from "next-auth/react";

// react-query
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
const queryClient = new QueryClient();

// libraries
import { AnimatePresence } from "framer-motion";
import NextNProgress from "nextjs-progressbar";

// styles
import "@/styles/globals.css";
import Head from "next/head";
import { CookiesProvider } from "react-cookie";

export default function App({
  Component,
  pageProps: { session, ...pageProps },
}: AppProps) {
  const [theme, setTheme] = useState<string>("dark");
  const router = useRouter();

  useEffect(() => {
    const start = () => {
      const thisHTML = document.getElementsByTagName("html")[0];
      if (thisHTML.classList.contains("dark")) setTheme("dark");
      else setTheme("light");
    };
    router.events.on("routeChangeStart", start);
  }, [router]);

  return (
    <QueryClientProvider client={queryClient}>
      <CookiesProvider>
        <SessionProvider session={session}>
          <Head>
            <title>폰트 아카이브 | 상업용 무료 한글 폰트 저장소</title>
            <meta
              name="description"
              content="폰트 아카이브는 다양한 글꼴을 수집하고 제공하는 플랫폼으로, 특히 상업적 목적으로 사용할 수 있는 폰트를 중심으로 구성되어 있습니다. 이 프로젝트의 목적은 디자이너와 개발자들이 필요로 하는 다양한 글꼴을 손쉽게 찾고 활용할 수 있도록 돕는 것으로, 사용자는 폰트 아카이브를 통해 개성 있는 서체를 탐색하고 다운로드하여, 브랜드 아이덴티티를 강화하거나 프로젝트에 적합한 스타일을 부여할 수 있습니다."
            />
            <link rel="icon" href="/favicon.ico" />

            {/* openGraph */}
            <meta property="og:type" content="website" />
            <meta
              property="og:title"
              content="폰트 아카이브 | 상업용 무료 한글 폰트 저장소"
            />
            <meta
              property="og:description"
              content="폰트 아카이브는 다양한 글꼴을 수집하고 제공하는 플랫폼으로, 특히 상업적 목적으로 사용할 수 있는 폰트를 중심으로 구성되어 있습니다. 이 프로젝트의 목적은 디자이너와 개발자들이 필요로 하는 다양한 글꼴을 손쉽게 찾고 활용할 수 있도록 돕는 것으로, 사용자는 폰트 아카이브를 통해 개성 있는 서체를 탐색하고 다운로드하여, 브랜드 아이덴티티를 강화하거나 프로젝트에 적합한 스타일을 부여할 수 있습니다."
            />
            <meta property="og:locale" content="ko_KR" />
            <meta property="og:url" content="https://fonts.taedonn.com" />
            <meta
              property="og:image"
              content="https://fonts-archive.s3.ap-northeast-2.amazonaws.com/meta_image.png"
            />

            {/* twitter */}
            <meta name="twitter:card" content="summary_large_image" />
            <meta
              name="twitter:title"
              content="폰트 아카이브 | 상업용 무료 한글 폰트 저장소"
            />
            <meta
              name="twitter:description"
              content="폰트 아카이브는 다양한 글꼴을 수집하고 제공하는 플랫폼으로, 특히 상업적 목적으로 사용할 수 있는 폰트를 중심으로 구성되어 있습니다. 이 프로젝트의 목적은 디자이너와 개발자들이 필요로 하는 다양한 글꼴을 손쉽게 찾고 활용할 수 있도록 돕는 것으로, 사용자는 폰트 아카이브를 통해 개성 있는 서체를 탐색하고 다운로드하여, 브랜드 아이덴티티를 강화하거나 프로젝트에 적합한 스타일을 부여할 수 있습니다."
            />
            <meta
              name="twitter:image"
              content="https://fonts-archive.s3.ap-northeast-2.amazonaws.com/meta_image.png"
            />
          </Head>
          <main>
            <NextNProgress
              color={theme === "dark" ? "#8AB4F8" : "#1B73E7"}
              options={{ showSpinner: false }}
              transformCSS={(css) => {
                return (
                  <style>{css + `#nprogress .peg { box-shadow: none; }`}</style>
                );
              }}
            />
            <AnimatePresence
              mode="wait" // 새 페이지 로딩 전 페이지 아웃 애니메이션 끝까지 실행
              // initial={false} // false 시 첫 페이지 로딩 애니메이션 안함
              onExitComplete={() => window.scrollTo(0, 0)} // 페이지 아웃 애니메이션 끝나면 스크롤 이동
            >
              <Component {...pageProps} />
            </AnimatePresence>
          </main>
        </SessionProvider>
      </CookiesProvider>
    </QueryClientProvider>
  );
}
