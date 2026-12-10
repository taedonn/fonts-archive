"use client";

import { onMouseDown, onMouseOut, onMouseUp } from "@/libs/common";
import dateUtil from "@/utils/dateUtil";
import Link from "next/link";
import { useEffect } from "react";
import { validateEmail } from "../functions/fnApiUser";

interface IProps {
  user: IUser;
}

export default function ConfirmPage(props: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const { user } = props;

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  useEffect(() => {
    // 이메일 검증
    const fnValidateEmail = async () => {
      try {
        await validateEmail({
          email_token: user.user_email_token,
        });
      } catch {}
    };
    fnValidateEmail();
  }, []);

  return (
    <>
      <div className="w-full h-full absolute left-0 top-0 flex justify-center items-center text-center text-theme-2 dark:text-theme-w">
        <div className="w-90">
          <div className="text-3xl font-medium">
            환영합니다 {user.user_name}님!
          </div>
          <div className="text-sm mt-2.5 leading-relaxed">
            폰트 아카이브의 회원이 되어주셔서 감사합니다. <br />
            앞으로 다양한 기능이 추가될 예정이니 자주 방문해 주세요!
          </div>
          <div
            style={{ fontFamily: "Intel One Mono" }}
            className="w-full px-7 py-4 mt-5 text-left leading-loose rounded-lg text-sm bg-theme-h-1/20 dark:bg-theme-f-8/20 border border-dashed border-theme-h-1 dark:border-theme-f-8"
          >
            이름: {user.user_name} <br />
            이메일: {user.user_id} <br />
            가입일: {dateUtil.setDate(user.created_at, "YYYY-MM-DD")}
          </div>
          <div className="flex justify-center items-center mt-10">
            <Link
              href="/"
              onMouseDown={(e) => onMouseDown(e, 0.95, true)}
              onMouseUp={onMouseUp}
              onMouseOut={onMouseOut}
              className="flex justify-center items-center w-33 h-9 rounded-lg text-sm border border-theme-h-1 dark:border-theme-f-8 hover:bg-theme-h-1 hover:dark:bg-theme-f-8 text-theme-h-1 dark:text-theme-f-8 hover:text-theme-w hover:dark:text-theme-d-2 cursor-pointer duration-100"
            >
              메인 페이지
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
