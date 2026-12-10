"use client";

import AdSense from "@/modules/adSense";
import Button from "@/modules/button";
import TextInput from "@/modules/textInput";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";
import {
  registerUser,
  registerVerifyId,
  sendRegisterVerifyEmail,
} from "../../functions/fnApiUser";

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
  const [nameChk, setNameChk] = useState<string>("");
  const [nameVal, setNameVal] = useState<string>("");
  const [idChk, setIdChk] = useState<string>("");
  const [idVal, setIdVal] = useState<string>("");
  const [pwChk, setPwChk] = useState<string>("");
  const [pwVal, setPwVal] = useState<string>("");
  const [pwConfirmChk, setPwConfirmChk] = useState<string>("");
  const [pwConfirmVal, setPwConfirmVal] = useState<string>("");
  const [termsChk, setTermsChk] = useState<boolean>(false);
  const [privacyChk, setPrivacyChk] = useState<boolean>(false);
  const [alertDisplay, setAlertDisplay] = useState<boolean>(false);

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 폼 서밋 이벤트 핸들러
   * @returns {Promise<void>}
   */
  const handleOnSubmit = useCallback(async (): Promise<void> => {
    // 유효성 패턴
    const emailPattern = /^[A-Za-z0-9_.-]+@[A-Za-z0-9-]+\.[A-Za-z0-9-]+$/;
    const pwPattern = /^(?=.*?[a-zA-Z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,20}$/;

    // 유효성 검사
    if (nameVal === "") {
      setNameChk("empty");
      return;
    } else if (idVal === "") {
      setIdChk("empty");
      return;
    } else if (!emailPattern.test(idVal)) {
      setIdChk("wrong-pattern");
      return;
    } else if (pwVal === "") {
      setPwChk("empty");
      return;
    } else if (!pwPattern.test(pwVal)) {
      setPwChk("wrong-pattern");
      return;
    } else if (pwConfirmVal === "") {
      setPwConfirmChk("empty");
    } else if (pwConfirmVal !== pwVal) {
      setPwConfirmChk("unmatch");
    } else if (!termsChk || !privacyChk) {
      setAlertDisplay(true);
      return;
    }

    setIsLoading(true);

    try {
      // 이메일 중복 체크
      const verifyIdRes = await registerVerifyId({ id: idVal });

      if (verifyIdRes.ok) {
        if (!verifyIdRes.isExist) {
          // 회원가입
          try {
            const registerRes = await registerUser({
              id: idVal,
              pw: pwVal,
              name: nameVal,
            });

            if (registerRes.ok && registerRes.email_token) {
              // 회원가입 검증 이메일 발송
              try {
                const sendEmailRes = await sendRegisterVerifyEmail({
                  id: idVal,
                  name: nameVal,
                  email_token: registerRes.email_token,
                });

                if (sendEmailRes.ok && sendEmailRes.email_token) {
                  // 이메일 토큰을 가져와 회원가입 완료 페이지로 이동
                  router.push(
                    "/user/sendemail?token=" + sendEmailRes.email_token,
                  );
                }
              } catch {}
            }
          } catch {}
        } else {
          setIdChk("is-used");
        }
      } else {
        setIdChk("is-used");
      }
    } catch {
      setIdChk("is-used");
    } finally {
      setIsLoading(false);
    }
  }, [nameVal, idVal, pwVal, termsChk, privacyChk, router]);

  /**
   * 유효성 검사 후 다시 이름 입력 시 경고 메시지 해제
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setNameVal(e.target.value);
    setNameChk("");
  };

  /**
   * 유효성 검사 후 다시 아이디 입력 시 경고 메시지 해제
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const handleIdChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setIdVal(e.target.value);
    setIdChk("");
  };

  /**
   * 유효성 검사 후 다시 비밀번호 입력 시 경고 메시지 해제
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const handlePwChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setPwVal(e.target.value);
    setPwChk("");
    setPwConfirmChk("");
  };

  /**
   * 유효성 검사 후 다시 비밀번호 재입력 입력 시 경고 메시지 해제
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const handlePwConfirmChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ): void => {
    setPwConfirmVal(e.target.value);
    setPwChk("");
    setPwConfirmChk("");
  };

  /**
   * 서비스 이용약관 체크 변경 이벤트 핸들러
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const handleTermsChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    if (e.target.checked) {
      setTermsChk(true);
    } else {
      setTermsChk(false);
    }
  };

  /**
   * 개인정보 처리방침 체크 변경 이벤트 핸들러
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const handlePrivacyChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ): void => {
    if (e.target.checked) {
      setPrivacyChk(true);
    } else {
      setPrivacyChk(false);
    }
  };

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  // 뒤로가기 시 history가 남아있으면 state 변경
  useEffect(() => {
    const formName = document.getElementById("name") as HTMLInputElement | null;
    const formId = document.getElementById("id") as HTMLInputElement | null;
    const formPw = document.getElementById("pw") as HTMLInputElement | null;
    const formPwConfirm = document.getElementById(
      "pw-confirm",
    ) as HTMLInputElement | null;
    const formTerms = document.getElementById(
      "terms-check",
    ) as HTMLInputElement | null;
    const formPrivacy = document.getElementById(
      "privacy-check",
    ) as HTMLInputElement | null;

    if (formName?.value) setNameVal(formName.value);
    if (formId?.value) setIdVal(formId.value);
    if (formPw?.value) setPwVal(formPw.value);
    if (formPwConfirm?.value) setPwConfirmVal(formPwConfirm.value);
    if (formTerms?.checked) setTermsChk(true);
    if (formPrivacy?.checked) setPrivacyChk(true);
  }, []);

  // 엔터키 입력 시 가입하기 버튼 클릭
  useEffect(() => {
    const handleKeydown = (e: KeyboardEvent) => {
      if (e.key === "Enter") handleOnSubmit();
    };

    window.addEventListener("keydown", handleKeydown, false);
    return () => window.removeEventListener("keydown", handleKeydown);
  }, [handleOnSubmit]);

  return (
    <div className="w-full flex flex-col justify-center items-center text-theme-2 dark:text-theme-w">
      {/* Google AdSense */}
      <div className="hidden lg:flex fixed left-8 top-36">
        <AdSense
          pc={{
            style: "display: inline-block; width: 160px; height: 600px;",
            client: "ca-pub-7819549426971576",
            slot: "3299140583",
          }}
          mobile={{
            style: "display: inline-block; width: 160px; height: 600px;",
            client: "ca-pub-7819549426971576",
            slot: "3299140583",
          }}
          marginLeft={2}
        />
      </div>

      {/* Google AdSense */}
      <div className="hidden lg:flex fixed right-8 top-36">
        <AdSense
          pc={{
            style: "display: inline-block; width: 160px; height: 600px;",
            client: "ca-pub-7819549426971576",
            slot: "3299140583",
          }}
          mobile={{
            style: "display: inline-block; width: 160px; height: 600px;",
            client: "ca-pub-7819549426971576",
            slot: "3299140583",
          }}
          marginRight={2}
        />
      </div>

      <div className="w-90 flex flex-col justify-centert my-16 lg:my-24 mt-8 lg:mt-16">
        <h2 className="text-2xl font-bold mb-6">회원가입</h2>
        <form
          onSubmit={(e) => e.preventDefault()}
          id="register-form"
          className="w-full p-5 rounded-lg bg-theme-e dark:bg-theme-d-3 drop-shadow-default dark:drop-shadow-dark"
        >
          <TextInput
            onchange={handleNameChange}
            state={nameChk}
            stateMsg={[
              { state: "", msg: "" },
              { state: "empty", msg: "이름을 입력해 주세요." },
            ]}
            id="name"
            tabindex={1}
            placeholder="홍길동"
            label="이름"
          />
          <TextInput
            onchange={handleIdChange}
            state={idChk}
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
            tabindex={2}
            placeholder="example@example.com"
            label="이메일"
            marginTop={2}
          />
          <TextInput
            onchange={handlePwChange}
            state={pwChk}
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
            tabindex={3}
            placeholder="영문, 숫자, 특수문자 포함 8~20자"
            label="비밀번호"
            marginTop={2}
          />
          <TextInput
            onchange={handlePwConfirmChange}
            state={pwConfirmChk}
            stateMsg={[
              { state: "", msg: "" },
              { state: "empty", msg: "비밀번호를 다시 입력해 주세요." },
              { state: "unmatch", msg: "비밀번호가 일치하지 않습니다." },
            ]}
            type="password"
            id="pw-confirm"
            tabindex={4}
            placeholder="비밀번호 재입력"
            isLabeled={false}
            marginTop={0.5}
          />
          <div className="w-full h-px my-6 bg-theme-b dark:bg-theme-d-6"></div>
          {alertDisplay === true && (
            <div className="w-full h-10 px-2.5 mb-3 flex justify-between items-center rounded-lg border-2 border-theme-h-r text-xs bg-theme-h-r/20">
              <div className="flex items-center">
                <i className="text-sm text-theme-h-r fa-regular fa-bell"></i>
                <div className="ml-2">약관에 동의해 주세요.</div>
              </div>
              <div
                onClick={() => setAlertDisplay(false)}
                className="flex justify-center items-center cursor-pointer"
              >
                <i className="text-sm fa-solid fa-xmark"></i>
              </div>
            </div>
          )}
          <div className="w-full flex flex-col">
            <div className="w-full flex justify-between items-center">
              <div className="flex items-center">
                <input
                  onChange={handleTermsChange}
                  type="checkbox"
                  id="terms-check"
                  className="hidden"
                />
                <label
                  htmlFor="terms-check"
                  className="w-5 h-5 text-lg flex justify-center items-center cursor-pointer"
                >
                  {termsChk ? (
                    <i className="text-theme-h-1 dark:text-theme-f-8 fa-solid fa-square-check" />
                  ) : (
                    <i className="text-theme-h-1 dark:text-theme-f-8 fa-regular fa-square-check" />
                  )}
                </label>
                <p className="text-sm ml-1.5">서비스 이용약관 (필수)</p>
              </div>
              <Link
                href="/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-theme-6 dark:text-theme-d-c flex justify-center items-center hover:underline"
              >
                전문보기
              </Link>
            </div>
            <div className="w-full flex justify-between items-center mt-2">
              <div className="flex items-center">
                <input
                  onChange={handlePrivacyChange}
                  type="checkbox"
                  id="privacy-check"
                  className="hidden"
                />
                <label
                  htmlFor="privacy-check"
                  className="w-5 h-5 text-lg flex justify-center items-center cursor-pointer"
                >
                  {privacyChk ? (
                    <i className="text-theme-h-1 dark:text-theme-f-8 fa-solid fa-square-check" />
                  ) : (
                    <i className="text-theme-h-1 dark:text-theme-f-8 fa-regular fa-square-check" />
                  )}
                </label>
                <p className="text-sm ml-1.5">개인정보 처리방침 (필수)</p>
              </div>
              <Link
                href="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-theme-6 dark:text-theme-d-c flex justify-center items-center hover:underline"
              >
                전문보기
              </Link>
            </div>
          </div>

          <Button marginTop={1}>
            <button
              onClick={handleOnSubmit}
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
