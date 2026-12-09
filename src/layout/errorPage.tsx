"use client";

import { onMouseDown, onMouseOut, onMouseUp } from "@/libs/common";
import Link from "next/link";

interface IProps {
  msg: string;
  code: string;
}

export default function ErrorPage(props: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const { msg, code } = props;

  return (
    <>
      <div className="w-full h-full absolute left-0 top-0 flex flex-col justify-center items-center text-center text-l-2 dark:text-white">
        <div className="text-3xl leading-normal font-medium whitespace-pre-line">
          {msg}
        </div>
        <div
          style={{ fontFamily: "Intel One Mono" }}
          className="w-90 h-16 mt-4 flex justify-center items-center rounded-lg text-sm bg-h-1/20 dark:bg-f-8/20 border border-dashed border-h-1 dark:border-f-8"
        >
          {code}
        </div>
        <div className="flex items-center mt-10">
          <Link
            href="/"
            onMouseDown={(e) => onMouseDown(e, 0.95, true)}
            onMouseUp={onMouseUp}
            onMouseOut={onMouseOut}
            className="flex justify-center items-center w-32 h-9 rounded-lg text-sm border border-h-1 dark:border-f-8 hover:bg-h-1 hover:dark:bg-f-8 text-h-1 hover:text-white dark:text-f-8 hover:dark:text-d-2 cursor-pointer duration-100"
          >
            메인 페이지
          </Link>
        </div>
      </div>
    </>
  );
}
