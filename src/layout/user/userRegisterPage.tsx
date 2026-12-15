"use client";

import AdSense from "@/modules/adSense";
import Button from "@/modules/button";
import TextInput from "@/modules/textInput";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { Dispatch, SetStateAction, useState } from "react";
import {
  registerUser,
  registerVerifyId,
  sendRegisterVerifyEmail,
} from "../../functions/fnApiUser";

/**
 * =====================================================================
 *  상수 선언부
 * =====================================================================
 */
// 유효성 패턴
const EMAIL_PATTERN = /^[A-Za-z0-9_.-]+@[A-Za-z0-9-]+\.[A-Za-z0-9-]+$/;
const PW_PATTERN = /^(?=.*?[a-zA-Z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,20}$/;
// 구글 애드센스
const SIDE_AD = {
  style: "display: inline-block; width: 160px; height: 600px;",
  client: "ca-pub-7819549426971576",
  slot: "3299140583",
};

/**
 * =====================================================================
 *  타입 선언부
 * =====================================================================
 */
// 검증 상태를 가지는 입력 항목
type Field = "name" | "id" | "pw" | "pwConfirm";

/**
 * =====================================================================
 *  유틸 선언부
 * =====================================================================
 */
/**
 * 폼 요소에서 인풋 값 읽기
 */
const getValue = (elements: HTMLFormControlsCollection, id: string): string => {
  return (elements.namedItem(id) as HTMLInputElement | null)?.value ?? "";
};

/**
 * 약관 동의 체크박스 컴포넌트
 */
interface IAgreementRowProps {
  id: string;
  label: string;
  href: string;
  checked: boolean;
  setChecked: Dispatch<SetStateAction<boolean>>;
}

function AgreementRow({
  id,
  label,
  href,
  checked,
  setChecked,
}: IAgreementRowProps) {
  return (
    <div className="w-full flex justify-between items-center">
      <div className="flex items-center">
        <input
          type="checkbox"
          id={id}
          className="hidden"
          onChange={(e) => setChecked(e.target.checked)}
          checked={checked}
        />
        <label
          htmlFor={id}
          className="w-5 h-5 text-lg flex justify-center items-center cursor-pointer"
        >
          {!checked ? (
            <i className="text-theme-h-1 dark:text-theme-f-8 fa-regular fa-square-check" />
          ) : (
            <i className="text-theme-h-1 dark:text-theme-f-8 fa-solid fa-square-check" />
          )}
        </label>
        <p className="text-sm ml-1.5">{label}</p>
      </div>
      <Link
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-xs text-theme-6 dark:text-theme-d-c flex justify-center items-center hover:underline"
      >
        전문보기
      </Link>
    </div>
  );
}

export default function UserRegisterPage() {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const router = useRouter();

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [isLoading, setIsLoading] = useState<boolean>(false);
  // 입력 검증 상태 ("" 이면 정상)
  const [checks, setChecks] = useState<Record<Field, string>>({
    name: "",
    id: "",
    pw: "",
    pwConfirm: "",
  });
  // 상단 알럿 메시지 ("" 이면 숨김)
  const [alertMsg, setAlertMsg] = useState<string>("");
  const [isTermsChecked, setIsTermsChecked] = useState<boolean>(false);
  const [isPrivacyChecked, setIsPrivacyChecked] = useState<boolean>(false);

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 검증 상태 변경
   */
  const setCheck = (field: Field, state: string): void => {
    setChecks((prev) => ({ ...prev, [field]: state }));
  };

  /**
   * 유효성 검사 후 다시 입력 시 경고 메시지 해제
   */
  const clearChecks = (...fields: Field[]): void => {
    setChecks((prev) => {
      const next = { ...prev };
      fields.forEach((field) => {
        next[field] = "";
      });
      return next;
    });
  };

  /**
   * 회원가입 (폼 제출 이벤트 핸들러)
   */
  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    e.preventDefault();
    if (isLoading) return;

    // 입력값은 제출 시점에 폼에서 직접 읽음 (자동완성, 뒤로가기 복원 값도 반영됨)
    const { elements } = e.currentTarget;
    const name = getValue(elements, "name");
    const email = getValue(elements, "id");
    const pw = getValue(elements, "pw");
    const pwConfirm = getValue(elements, "pw-confirm");

    // 유효성 검사 (첫 번째로 걸린 항목만 표시)
    if (name === "") {
      setCheck("name", "empty");
      return;
    }
    if (email === "") {
      setCheck("id", "empty");
      return;
    }
    if (!EMAIL_PATTERN.test(email)) {
      setCheck("id", "wrong-pattern");
      return;
    }
    if (pw === "") {
      setCheck("pw", "empty");
      return;
    }
    if (!PW_PATTERN.test(pw)) {
      setCheck("pw", "wrong-pattern");
      return;
    }
    if (pwConfirm === "") {
      setCheck("pwConfirm", "empty");
      return;
    }
    if (pwConfirm !== pw) {
      setCheck("pwConfirm", "unmatch");
      return;
    }
    if (!isTermsChecked || !isPrivacyChecked) {
      setAlertMsg("약관에 동의해 주세요.");
      return;
    }

    setAlertMsg("");
    setIsLoading(true);

    let result: "success" | "used" | "fail" = "fail";

    try {
      // 이메일 중복 체크
      const verifyIdRes = await registerVerifyId({ id: email });

      if (verifyIdRes.ok && verifyIdRes.isExist) {
        result = "used";
      } else if (verifyIdRes.ok) {
        // 회원가입
        const registerRes = await registerUser({ id: email, pw, name });

        if (registerRes.ok && registerRes.email_token) {
          // 회원가입 검증 이메일 발송
          const sendEmailRes = await sendRegisterVerifyEmail({
            id: email,
            name,
            email_token: registerRes.email_token,
          });

          if (sendEmailRes.ok && sendEmailRes.email_token) {
            // 이메일 토큰을 가져와 회원가입 완료 페이지로 이동
            router.push(
              "/user/sendemail?token=" +
                encodeURIComponent(sendEmailRes.email_token),
            );
            result = "success";
          }
        }
      }
    } catch {}

    // 페이지 이동 중에는 로딩 유지
    if (result === "success") return;

    if (result === "used") {
      setCheck("id", "is-used");
    } else {
      setAlertMsg("회원가입에 실패했습니다. 잠시 후 다시 시도해 주세요.");
    }
    setIsLoading(false);
  };

  return (
    <div className="w-full flex flex-col justify-center items-center text-theme-2 dark:text-theme-w">
      {/* Google AdSense */}
      <div className="hidden lg:flex fixed left-8 top-36">
        <AdSense pc={SIDE_AD} mobile={SIDE_AD} marginLeft={2} />
      </div>

      {/* Google AdSense */}
      <div className="hidden lg:flex fixed right-8 top-36">
        <AdSense pc={SIDE_AD} mobile={SIDE_AD} marginRight={2} />
      </div>

      <div className="w-90 flex flex-col justify-center my-16 lg:my-24 mt-8 lg:mt-16">
        <h2 className="text-2xl font-bold mb-6">회원가입</h2>
        <form
          onSubmit={handleSubmit}
          id="register-form"
          className="w-full p-5 rounded-lg bg-theme-e dark:bg-theme-d-3 drop-shadow-default dark:drop-shadow-dark"
        >
          <TextInput
            onchange={() => clearChecks("name")}
            state={checks.name}
            stateMsg={[
              { state: "", msg: "" },
              { state: "empty", msg: "이름을 입력해 주세요." },
            ]}
            id="name"
            autocomplete="name"
            tabindex={1}
            placeholder="홍길동"
            label="이름"
          />
          <TextInput
            onchange={() => clearChecks("id")}
            state={checks.id}
            stateMsg={[
              { state: "", msg: "" },
              { state: "empty", msg: "이메일을 입력해 주세요." },
              {
                state: "wrong-pattern",
                msg: "이메일 형식이 올바르지 않습니다.",
              },
              { state: "is-used", msg: "이미 등록된 이메일입니다." },
            ]}
            id="id"
            autocomplete="username"
            tabindex={2}
            placeholder="example@example.com"
            label="이메일"
            marginTop={2}
          />
          <TextInput
            onchange={() => clearChecks("pw", "pwConfirm")}
            state={checks.pw}
            stateMsg={[
              { state: "", msg: "" },
              { state: "empty", msg: "비밀번호를 입력해 주세요." },
              {
                state: "wrong-pattern",
                msg: "비밀번호 형식이 올바르지 않습니다.",
              },
            ]}
            type="password"
            id="pw"
            autocomplete="new-password"
            tabindex={3}
            placeholder="영문, 숫자, 특수문자 포함 8~20자"
            label="비밀번호"
            marginTop={2}
          />
          <TextInput
            onchange={() => clearChecks("pw", "pwConfirm")}
            state={checks.pwConfirm}
            stateMsg={[
              { state: "", msg: "" },
              { state: "empty", msg: "비밀번호를 다시 입력해 주세요." },
              { state: "unmatch", msg: "비밀번호가 일치하지 않습니다." },
            ]}
            type="password"
            id="pw-confirm"
            autocomplete="new-password"
            tabindex={4}
            placeholder="비밀번호 재입력"
            isLabeled={false}
            marginTop={0.5}
          />
          <div className="w-full h-px my-6 bg-theme-b dark:bg-theme-d-6"></div>
          {alertMsg && (
            <div
              role="alert"
              className="w-full h-10 px-2.5 mb-3 flex justify-between items-center rounded-lg border-2 border-theme-h-r text-xs bg-theme-h-r/20"
            >
              <div className="flex items-center">
                <i className="text-sm text-theme-h-r fa-regular fa-bell"></i>
                <div className="ml-2">{alertMsg}</div>
              </div>
              <button
                type="button"
                aria-label="닫기"
                onClick={() => setAlertMsg("")}
                className="flex justify-center items-center cursor-pointer"
              >
                <i className="text-sm fa-solid fa-xmark"></i>
              </button>
            </div>
          )}
          <div className="w-full flex flex-col gap-2">
            <AgreementRow
              id="terms-check"
              label="서비스 이용약관 (필수)"
              href="/terms"
              checked={isTermsChecked}
              setChecked={setIsTermsChecked}
            />
            <AgreementRow
              id="privacy-check"
              label="개인정보 처리방침 (필수)"
              href="/privacy"
              checked={isPrivacyChecked}
              setChecked={setIsPrivacyChecked}
            />
          </div>

          <Button marginTop={1}>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-full flex justify-center items-center"
            >
              {isLoading ? (
                <span className="loader border-2 border-theme-h-e dark:border-theme-d-6 border-b-theme-h-1 dark:border-b-theme-f-8 w-4 h-4"></span>
              ) : (
                "이메일 인증 후 가입하기"
              )}
            </button>
          </Button>
        </form>
      </div>
    </div>
  );
}
