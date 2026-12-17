"use client";

import { pressEvents } from "@/libs/common";
import { AnimatePresence } from "motion/react";
import { useEffect, useRef, useState } from "react";
import Motion from "../motion";

// 자동으로 닫히기까지의 시간 (ms)
const AUTO_CLOSE_DELAY = 3000;

export default function FloatingAlert({ alert, onClose }: IFloatingAlertOptions) {
  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  // 최신 onClose 유지 (인라인 함수를 넘겨도 타이머가 재등록되지 않음)
  const onCloseRef = useRef(onClose);

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  // 마우스를 올려두는 동안에는 자동으로 닫지 않음 (알럿 안의 링크를 누를 수 있도록)
  // 알럿 id 기준으로 저장해서, 올려둔 채로 닫혀도 다음 알럿에는 영향이 없도록 함
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const isHovered = alert !== null && hoveredId === alert.id;

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  // 알럿이 새로 뜨거나 마우스가 벗어나면 타이머를 다시 시작
  useEffect(() => {
    if (!alert || isHovered) return;

    const timer = setTimeout(() => onCloseRef.current(), AUTO_CLOSE_DELAY);
    return () => clearTimeout(timer);
  }, [alert?.id, isHovered]);

  const isSuccess = alert?.status === "success";

  return (
    <div className="fixed z-30 top-20 inset-x-0 px-4 flex justify-center pointer-events-none">
      <AnimatePresence mode="wait">
        {alert && (
          <Motion
            key={alert.id}
            type="fadeDown"
            className="pointer-events-auto w-max max-w-full"
          >
            <div
              onMouseEnter={() => setHoveredId(alert.id)}
              onMouseLeave={() => setHoveredId(null)}
              role={isSuccess ? "status" : "alert"}
              aria-live={isSuccess ? "polite" : "assertive"}
              className={`${
                isSuccess
                  ? "border-theme-h-1 dark:border-theme-f-8"
                  : "border-theme-h-r"
              } min-h-12 px-4 py-3 flex items-center gap-3 rounded-lg border-2 text-sm text-theme-2 dark:text-theme-w bg-theme-w dark:bg-theme-d-3 shadow-lg`}
            >
              <i
                className={`${
                  isSuccess
                    ? "text-theme-h-1 dark:text-theme-f-8 fa-circle-check"
                    : "text-theme-h-r fa-circle-exclamation"
                } text-base fa-solid`}
              ></i>
              <div className="break-keep">{alert.message}</div>
              <button
                type="button"
                aria-label="알림 닫기"
                onClick={onClose}
                {...pressEvents(0.85)}
                className="ml-1 flex justify-center items-center cursor-pointer"
              >
                <i className="text-base fa-solid fa-xmark"></i>
              </button>
            </div>
          </Motion>
        )}
      </AnimatePresence>
    </div>
  );
}
