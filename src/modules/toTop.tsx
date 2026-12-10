"use client";

import { onMouseDown, onMouseOut, onMouseUp } from "@/libs/common";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export default function ToTop() {
  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  const tooltip = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLDivElement>(null);

  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const pathname = usePathname();

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 맨 위로 버튼 클릭 이벤트 핸들러
   * @returns {void}
   */
  const goUp = (): void => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /**
   * 스크롤이 풋터와 만났을 때 위치 변경 이벤트 핸들러
   * @returns {void}
   */
  const handleScroll = (): void => {
    const body = document.body as HTMLBodyElement;
    const footer = document.getElementsByTagName("footer")[0] as HTMLElement;

    if (tooltip.current && footer) {
      // 풋터와 만나면
      if (
        window.scrollY + window.innerHeight >=
        body.offsetHeight - footer.offsetHeight
      ) {
        tooltip.current.style.position = "absolute";
        tooltip.current.style.bottom = footer.offsetHeight + 16 + "px";
      } else {
        tooltip.current.style.position = "fixed";
        tooltip.current.style.bottom = "16px";
      }
    }

    if (button.current) {
      // 첫 화면(100vh) 벗어나면
      if (window.scrollY >= window.innerHeight) {
        button.current.classList.remove("invisible", "opacity-0", "right-0");
        button.current.classList.add("visible", "opacity-100", "right-4");
      } else {
        button.current.classList.remove("visible", "opacity-100", "right-4");
        button.current.classList.add("invisible", "opacity-0", "right-0");
      }
    }
  };

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);
  useEffect(() => {
    handleScroll();
  }, [pathname]);

  return (
    <div
      ref={tooltip}
      onMouseDown={(e) => onMouseDown(e, 0.9, true)}
      onMouseUp={onMouseUp}
      onMouseOut={onMouseOut}
      className="w-10 h-10 group fixed z-10 right-0 bottom-4 flex flex-col justify-start items-start"
    >
      <div
        ref={button}
        onClick={goUp}
        className="invisible opacity-0 w-full h-full rounded-full absolute right-0 bottom-0 flex flex-row justify-center items-center mt-2 tlg:mt-1.5 duration-200 cursor-pointer bg-theme-h-e dark:bg-theme-f-8 group-hover:bg-theme-h-1 group-hover:dark:bg-theme-f-9 drop-default-tooltip"
      >
        <i className="text-lg text-theme-h-1 dark:text-theme-d-2 group-hover:text-theme-w group-hover:dark:text-theme-d-2 fa-solid fa-angle-up"></i>
      </div>
    </div>
  );
}
