"use client";

import { pressEvents } from "@/libs/common";
import { AnimatePresence } from "motion/react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import Motion from "../motion";

export default function LoginAlert({ isActive, onClose }: ILoginAlertOptions) {
  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  // 최신 onClose 유지 (인라인 함수를 넘겨도 타이머/리스너가 재등록되지 않음)
  const onCloseRef = useRef(onClose);

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  // 알럿 노출 중에는 일정 시간 후 또는 스크롤 시 알럿창 닫기
  useEffect(() => {
    if (!isActive) return;

    const handleClose = (): void => {
      onCloseRef.current();
    };

    const timer = setTimeout(handleClose, 2000);
    // once: 첫 스크롤에서 한 번만 실행 후 자동 제거
    window.addEventListener("scroll", handleClose, {
      passive: true,
      once: true,
    });

    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", handleClose);
    };
  }, [isActive]);

  return (
    <AnimatePresence>
      {isActive && (
        <Motion className="fixed z-20 top-6 right-4 lg:right-8 w-max h-16 px-4 flex justify-between items-center rounded-lg text-sm bg-theme-f dark:bg-theme-d-3 drop-shadow-default dark:drop-shadow-dark">
          <div className="flex items-center">
            <i className="text-lg text-theme-h-1 dark:text-theme-f-8 bi bi-stars"></i>
            <div className="ml-3">
              좋아요 기능은 로그인 시 이용 가능합니다. <br />
              <Link
                href="/user/login"
                className="text-theme-h-1 dark:text-theme-f-8 hover:underline"
              >
                로그인 하러 가기
              </Link>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            {...pressEvents(0.85)}
            className="flex justify-center items-center ml-3 cursor-pointer"
          >
            <i className="text-lg fa-solid fa-xmark"></i>
          </button>
        </Motion>
      )}
    </AnimatePresence>
  );
}
