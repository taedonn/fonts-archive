"use client";

import ProgressBar from "@/modules/progressBar";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v15-appRouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SessionProvider } from "next-auth/react";
import { useState } from "react";
import { CookiesProvider } from "react-cookie";
import { AlertProvider } from "./alertProvider";

interface IProps {
  children: React.ReactNode;
  theme?: string;
}

export default function RootLayoutClientProvider(props: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  // props
  const { children, theme } = props;
  // 리액트 쿼리 클라이언트
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      {/* next-auth */}
      <SessionProvider>
        {/* react-cookie */}
        <CookiesProvider>
          {/* mui */}
          <AppRouterCacheProvider>
            {/* Progress bar */}
            <ProgressBar theme={theme} />
            {/* 커스텀 알럿 */}
            <AlertProvider>{children}</AlertProvider>
          </AppRouterCacheProvider>
        </CookiesProvider>
      </SessionProvider>
    </QueryClientProvider>
  );
}
