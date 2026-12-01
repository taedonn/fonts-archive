"use client";

import ProgressBar from "@/components/progressBar";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v15-appRouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { SessionProvider } from "next-auth/react";
import { useState } from "react";
import { CookiesProvider } from "react-cookie";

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
      {/* framer-motion */}
      <AnimatePresence mode="sync">
        {/* next-auth */}
        <SessionProvider>
          {/* react-cookie */}
          <CookiesProvider>
            {/* mui */}
            <AppRouterCacheProvider>
              {/* Progress bar */}
              <ProgressBar theme={theme} />
              {children}
            </AppRouterCacheProvider>
          </CookiesProvider>
        </SessionProvider>
      </AnimatePresence>
    </QueryClientProvider>
  );
}
