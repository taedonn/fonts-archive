import { cookies } from "next/headers";
import Script from "next/script";
import RootLayoutClientProvider from "./rootLayoutClientProvider";

export default async function RootLayoutServerProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  // 쿠키
  const cookieStore = await cookies();
  // 컬러
  const theme = cookieStore.get("theme")?.value;

  return (
    <html
      lang="ko"
      id="root"
      className={theme === "dark" ? "dark" : ""}
      data-color-scheme={theme === "dark" ? "dark" : "light"}
    >
      <head>
        {/* Icons */}
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
        />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/bootstrap-icons/1.11.3/font/bootstrap-icons.min.css"
        />

        {/* 폰트 */}
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/fonts-archive/IntelOneMono/IntelOneMono.css"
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
        <Script id="google-analytics-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID}');
          `}
        </Script>
      </head>

      <body className="font-sans absolute w-full min-h-full">
        <RootLayoutClientProvider theme={theme}>
          {children}
        </RootLayoutClientProvider>
      </body>
    </html>
  );
}
