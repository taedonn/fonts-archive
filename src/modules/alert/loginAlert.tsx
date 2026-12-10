"use client";

import { onMouseDown, onMouseOut, onMouseUp } from "@/libs/common";
import Link from "next/link";
import Motion from "../motion";

export default function LoginAlert(props: ILoginAlertOptions) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const { onClose } = props;

  return (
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
        onMouseDown={(e) => onMouseDown(e, 0.85, true)}
        onMouseUp={onMouseUp}
        onMouseOut={onMouseOut}
        className="flex justify-center items-center ml-3 cursor-pointer"
      >
        <i className="text-lg fa-solid fa-xmark"></i>
      </button>
    </Motion>
  );
}
