"use client";

import useAlert from "@/customHooks/useAlert";
import { USER_FIND_PW_PAGE_AD } from "@/libs/constants";
import AdSense from "@/modules/adSense";
import Button from "@/modules/button";
import TextInput from "@/modules/textInput";
import Link from "next/link";
import { useState, useTransition } from "react";
import { findUserPw } from "../../functions/fnApiUser";

export default function UserFindpwPage() {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  // 알럿
  const { showAlert } = useAlert();

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [nameChk, setNameChk] = useState("");
  const [idChk, setIdChk] = useState("");
  const [isPending, startTransition] = useTransition();

  /**
   * =====================================================================
   *  지역함수 선언부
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

        if (res.ok) {
          showAlert(
            "success",
            <>
              이메일로 임시 비밀번호가 발급되었습니다.
              <Link
                href="/user/login"
                className="ml-2 text-theme-h-1 dark:text-theme-f-8 hover:underline"
              >
                로그인 하기
              </Link>
            </>,
          );
        } else {
          showAlert("fail", "일치하는 유저가 없습니다.");
        }
      } catch {
        showAlert("fail", "일치하는 유저가 없습니다.");
      }
    });
  };

  return (
    <div className="w-full flex flex-col justify-center items-center">
      {/* Google AdSense */}
      <div className="hidden lg:flex fixed left-8 top-36">
        <AdSense pc={USER_FIND_PW_PAGE_AD} mobile={USER_FIND_PW_PAGE_AD} />
      </div>

      {/* Google AdSense */}
      <div className="hidden lg:flex fixed right-8 top-36">
        <AdSense pc={USER_FIND_PW_PAGE_AD} mobile={USER_FIND_PW_PAGE_AD} />
      </div>

      <div className="w-90 flex flex-col justify-center my-16 lg:my-24 mt-8 lg:mt-16 text-theme-2 dark:text-theme-w">
        <h2 className="text-2xl font-bold mb-6">비밀번호 찾기</h2>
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
