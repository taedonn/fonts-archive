"use client";

import AdSense from "@/modules/adSense";
import Button from "@/modules/button";
import TextInput from "@/modules/textInput";
import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";
import { findUserPw } from "../../functions/fnApiUser";

export default function UserFindpwPage() {
  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [nameVal, setNameVal] = useState<string>("");
  const [nameChk, setNameChk] = useState<string>("");
  const [idVal, setIdVal] = useState<string>("");
  const [idChk, setIdChk] = useState<string>("");
  const [alertDisplay, setAlertDisplay] = useState<boolean>(false);
  const [isValid, setIsValid] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 이름 변경 이벤트 핸들러
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setNameChk("");
    setNameVal(e.target.value);
  };

  /**
   * 아이디 변경 이벤트 핸들러
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const handleIdChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setIdChk("");
    setIdVal(e.target.value);
  };

  /**
   * 알럿창 닫기 이벤트 핸들러
   * @returns {void}
   */
  const handleAlertClose = (): void => {
    setAlertDisplay(false);
  };

  /**
   * 폼 서밋 이벤트 핸들러
   * @returns {Promise<void>}
   */
  const handleOnSubmit = useCallback(async (): Promise<void> => {
    if (nameVal === "") {
      setNameChk("empty");
    } else if (idVal === "") {
      setIdChk("empty");
    } else {
      setIsLoading(true);

      try {
        const res = await findUserPw({ id: idVal, name: nameVal });

        if (res.ok) {
          setIsValid(true);
        } else {
          setIsValid(false);
        }
      } catch {
        setIsValid(false);
      } finally {
        setIsLoading(false);
        setAlertDisplay(true);
      }
    }
  }, [nameVal, idVal]);

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  // 뒤로가기 시 history가 남아있으면 state 변경
  useEffect(() => {
    const formName = document.getElementById("name") as HTMLInputElement | null;
    const formId = document.getElementById("id") as HTMLInputElement | null;
    if (formName?.value) {
      setNameVal(formName.value);
    }
    if (formId?.value) {
      setIdVal(formId.value);
    }
  }, []);
  // 엔터키 입력 시 가입하기 이벤트 실행
  useEffect(() => {
    const handleKeydown = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleOnSubmit();
      }
    };

    window.addEventListener("keydown", handleKeydown, false);
    return () => window.removeEventListener("keydown", handleKeydown);
  }, [handleOnSubmit]);

  return (
    <div className="w-full flex flex-col justify-center items-center">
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
        />
      </div>
      <div className="w-90 flex flex-col justify-center my-16 lg:my-24 mt-8 lg:mt-16 text-theme-2 dark:text-theme-w">
        <h2 className="text-2xl font-bold mb-6">비밀번호 찾기</h2>
        {alertDisplay === true ? (
          isValid ? (
            <div className="w-full h-10 px-2.5 mb-3 flex justify-between items-center rounded-lg border-2 border-theme-h-1 dark:border-theme-f-8 text-xs bg-theme-h-1/20 dark:bg-theme-f-8/20">
              <div className="flex items-center">
                <i className="text-sm text-theme-h-1 dark:text-theme-f-8 fa-regular fa-bell"></i>
                <div className="ml-2">
                  이메일로 임시 비밀번호가 발급되었습니다.{" "}
                  <Link
                    href="/user/login"
                    className="ml-2 text-theme-h-1 dark:text-theme-f-8 hover:underline"
                  >
                    로그인 하기
                  </Link>
                </div>
              </div>
              <div
                onClick={handleAlertClose}
                className="flex justify-center items-center cursor-pointer"
              >
                <i className="text-sm fa-solid fa-xmark"></i>
              </div>
            </div>
          ) : (
            <div className="w-full h-10 px-2.5 mb-3 flex justify-between items-center rounded-lg border-2 border-theme-h-r text-xs bg-theme-h-r/20">
              <div className="flex items-center">
                <i className="text-sm text-theme-h-r fa-regular fa-bell"></i>
                <div className="ml-2">일치하는 유저가 없습니다.</div>
              </div>
              <div
                onClick={handleAlertClose}
                className="flex justify-center items-center cursor-pointer"
              >
                <i className="text-sm fa-solid fa-xmark"></i>
              </div>
            </div>
          )
        ) : (
          <></>
        )}
        <form
          onSubmit={(e) => e.preventDefault()}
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
              { state: "empty", msg: "아이디를 입력해 주세요." },
            ]}
            id="id"
            tabindex={2}
            placeholder="이메일을 입력해 주세요."
            label="아이디"
            marginTop={2}
          />
          <Button marginTop={1}>
            <button
              onClick={handleOnSubmit}
              className="w-full h-full flex justify-center items-center"
            >
              {isLoading ? (
                <span className="loader border-2 border-theme-h-e dark:border-theme-d-6 border-b-theme-h-1 dark:border-b-theme-f-8 w-4 h-4"></span>
              ) : (
                "다음"
              )}
            </button>
          </Button>
        </form>
        <div className="w-full flex justify-center items-center text-sm mt-6 text-theme-5 dark:text-theme-d-c">
          <Link
            href="/terms"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline"
          >
            서비스 이용약관
          </Link>
          <div className="mx-1">·</div>
          <Link
            href="/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline"
          >
            개인정보처리방침
          </Link>
        </div>
      </div>
    </div>
  );
}
