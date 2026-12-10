"use client";

import MailAnimation from "@/modules/mailAnimation";
import { sendRegisterVerifyEmail } from "../../functions/fnApiUser";

interface IProps {
  user: IUser;
}

export default function UserSendEmailPage(props: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const { user } = props;

  /**
   * 회원가입 검증 이메일 재발송
   * @returns {Promise<void>}
   */
  const resendEmail = async (): Promise<void> => {
    try {
      const res = await sendRegisterVerifyEmail({
        id: user.user_id,
        name: user.user_name,
        email_token: user.user_email_token,
      });

      if (res.ok) location.reload();
    } catch {}
  };

  return (
    <div className="w-full mb-24 md:mb-32 flex flex-col items-center text-theme-2 dark:text-theme-w">
      <div className="w-full px-4 text-theme-5 dark:text-theme-d-c relative flex flex-col justify-center items-center tlg:text-sm">
        <MailAnimation />
        <h2 className="mt-12 text-center leading-relaxed break-keep">
          <span className="font-bold">[{user.user_id}]</span>(으)로 메일이
          전송되었습니다. <br className="txs:hidden" />
          받으신 이메일의 링크를 클릭하시면 가입이 완료됩니다.
        </h2>
        <h3 className="mt-7 text-sm flex justify-center items-center">
          이메일을 확인할 수 없나요?
          <div
            onClick={resendEmail}
            className="text-theme-h-1 dark:text-theme-f-8 hover:underline ml-2 cursor-pointer"
          >
            인증 메일 다시 보내기
          </div>
        </h3>
      </div>
    </div>
  );
}
