"use client";

import AdSense from "@/modules/adSense";
import Button from "@/modules/button";
import TextInput from "@/modules/textInput";
import Link from "next/link";
import { useState, useTransition } from "react";
import { findUserPw } from "../../functions/fnApiUser";

/**
 * =====================================================================
 *  상수 선언부
 * =====================================================================
 */
const AD_SIDE = {
  style: "display: inline-block; width: 160px; height: 600px;",
  client: "ca-pub-7819549426971576",
  slot: "3299140583",
};

/**
 * =====================================================================
 *  유틸 선언부
 * =====================================================================
 */
/**
 * 폼 안의 입력값 조회 (id 또는 name 으로 검색)
 * 브라우저가 복원한 값(뒤로가기, 자동완성)도 그대로 반영됩니다.
 */
const getInputValue = (form: HTMLFormElement, id: string): string => {
  const input = form.elements.namedItem(id) as HTMLInputElement | null;

  return input?.value.trim() ?? "";
};

export default function UserFindpwPage() {
  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [nameChk, setNameChk] = useState("");
  const [idChk, setIdChk] = useState("");
  // 조회 결과 알럿 ("" = 숨김)
  const [result, setResult] = useState<"" | "success" | "fail">("");
  const [isPending, startTransition] = useTransition();

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 임시 비밀번호 발급 요청
   */
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();

    if (isPending) return;

    const name = getInputValue(e.currentTarget, "name");
    const id = getInputValue(e.currentTarget, "id");

    if (name === "") {
      setNameChk("empty");
      return;
    }

    if (id === "") {
      setIdChk("empty");
      return;
    }

    startTransition(async () => {
      try {
        const res = await findUserPw({ id, name });

        setResult(res.ok ? "success" : "fail");
      } catch {
        setResult("fail");
      }
    });
  };

  return (
    <div className="w-full flex flex-col justify-center items-center">
      {/* Google AdSense */}
      <div className="hidden lg:flex fixed left-8 top-36">
        <AdSense pc={AD_SIDE} mobile={AD_SIDE} />
      </div>

      {/* Google AdSense */}
      <div className="hidden lg:flex fixed right-8 top-36">
        <AdSense pc={AD_SIDE} mobile={AD_SIDE} />
      </div>

      <div className="w-90 flex flex-col justify-center my-16 lg:my-24 mt-8 lg:mt-16 text-theme-2 dark:text-theme-w">
        <h2 className="text-2xl font-bold mb-6">비밀번호 찾기</h2>
        {result !== "" && (
          <div
            className={`${
              result === "success"
                ? "border-theme-h-1 dark:border-theme-f-8 bg-theme-h-1/20 dark:bg-theme-f-8/20"
                : "border-theme-h-r bg-theme-h-r/20"
            } w-full h-10 px-2.5 mb-3 flex justify-between items-center rounded-lg border-2 text-xs`}
          >
            <div className="flex items-center">
              <i
                className={`${
                  result === "success"
                    ? "text-theme-h-1 dark:text-theme-f-8"
                    : "text-theme-h-r"
                } text-sm fa-regular fa-bell`}
              ></i>
              <div className="ml-2">
                {result === "success" ? (
                  <>
                    이메일로 임시 비밀번호가 발급되었습니다.{" "}
                    <Link
                      href="/user/login"
                      className="ml-2 text-theme-h-1 dark:text-theme-f-8 hover:underline"
                    >
                      로그인 하기
                    </Link>
                  </>
                ) : (
                  "일치하는 유저가 없습니다."
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setResult("")}
              aria-label="알림 닫기"
              className="flex justify-center items-center cursor-pointer"
            >
              <i className="text-sm fa-solid fa-xmark"></i>
            </button>
          </div>
        )}
        <form
          onSubmit={handleSubmit}
          className="w-full p-5 rounded-lg bg-theme-e dark:bg-theme-d-3 drop-shadow-default dark:drop-shadow-dark"
        >
          <TextInput
            onchange={() => setNameChk("")}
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
            onchange={() => setIdChk("")}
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
              type="submit"
              disabled={isPending}
              className="w-full h-full flex justify-center items-center"
            >
              {isPending ? (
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
