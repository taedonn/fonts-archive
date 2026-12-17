"use client";

import { AlertContext } from "@/layout/provider/alertProvider";
import { useContext } from "react";

/**
 * 플로팅 알럿 훅
 * @example
 * const { showAlert } = useAlert();
 * showAlert("success", "저장이 완료되었습니다.");
 * showAlert("fail", "저장에 실패했습니다.");
 */
export default function useAlert() {
  const context = useContext(AlertContext);

  if (!context) {
    throw new Error("useAlert는 AlertProvider 내부에서 사용해야 합니다.");
  }

  return context;
}
