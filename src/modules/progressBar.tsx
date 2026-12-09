"use client";

import NextTopLoader from "nextjs-toploader";
import { useEffect, useState } from "react";
import { useCookies } from "react-cookie";

interface IProps {
  theme?: string;
}

export default function ProgressBar(props: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  // props
  const { theme } = props;
  // 쿠키
  const [cookies] = useCookies(["theme"]);

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [color, setColor] = useState<string>(
    theme === "dark" ? "#8AB4F8" : "#1B73E7",
  );

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  useEffect(() => {
    setColor(cookies.theme === "dark" ? "#8AB4F8" : "#1B73E7");
  }, [cookies.theme]);

  return (
    <NextTopLoader
      color={color}
      showSpinner={false}
      height={3}
      shadow={false}
    />
  );
}
