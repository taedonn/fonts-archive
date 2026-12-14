"use client";

import { onMouseDown, onMouseOut, onMouseUp } from "@/libs/common";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export default function ToTop() {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const pathname = usePathname();

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  // 버튼 노출 여부 (첫 화면(100vh)을 벗어나면 true)
  const [isVisible, setIsVisible] = useState<boolean>(false);
  // 풋터와 만났을 때의 풋터 높이 (만나지 않았으면 null)
  const [footerHeight, setFooterHeight] = useState<number | null>(null);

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
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  // 스크롤 / 리사이즈 / 경로 변경 시 버튼 상태 갱신
  useEffect(() => {
    /**
     * 스크롤 위치에 따른 버튼 노출 여부 및 풋터 접촉 여부 갱신
     * - 같은 값으로 setState 하면 React가 리렌더링을 건너뛰므로 스크롤 중 매번 렌더링되지 않고 상태가 바뀔 때만 렌더링됨
     * @returns {void}
     */
    const update = (): void => {
      const footer = document.querySelector("footer");

      // 풋터와 만나면 풋터 높이만큼 위로 올림
      if (
        footer &&
        window.scrollY + window.innerHeight >=
          document.body.offsetHeight - footer.offsetHeight
      ) {
        setFooterHeight(footer.offsetHeight);
      } else {
        setFooterHeight(null);
      }

      setIsVisible(window.scrollY >= window.innerHeight);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  return (
    <div
      onMouseDown={(e) => onMouseDown(e, 0.9, true)}
      onMouseUp={onMouseUp}
      onMouseOut={onMouseOut}
      style={
        footerHeight === null
          ? undefined
          : { position: "absolute", bottom: footerHeight + 16 }
      }
      className="w-10 h-10 group fixed z-10 right-0 bottom-4 flex flex-col justify-start items-start"
    >
      <button
        type="button"
        aria-label="맨 위로"
        onClick={goUp}
        className={`${
          isVisible
            ? "visible opacity-100 right-4"
            : "invisible opacity-0 right-0"
        } w-full h-full rounded-full absolute bottom-0 flex flex-row justify-center items-center mt-2 tlg:mt-1.5 duration-200 cursor-pointer bg-theme-h-e dark:bg-theme-f-8 group-hover:bg-theme-h-1 group-hover:dark:bg-theme-f-9 drop-default-tooltip`}
      >
        <i className="text-lg text-theme-h-1 dark:text-theme-d-2 group-hover:text-theme-w group-hover:dark:text-theme-d-2 fa-solid fa-angle-up"></i>
      </button>
    </div>
  );
}
