"use client";

import { adminAddFont } from "@/functions/fnApiAdmin";
import Button from "@/modules/button";
import {
  FontFormFields,
  readFontFields,
  TFieldKey,
} from "@/modules/font/fontFormFields";
import { useRef, useState, useTransition } from "react";

export default function AdminFontAddPage() {
  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  const formRef = useRef<HTMLFormElement>(null);

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [alerts, setAlerts] = useState<Partial<Record<TFieldKey, string>>>({});
  const [result, setResult] = useState<"" | "success" | "fail">("");
  const [isPending, startTransition] = useTransition();

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 폰트 추가
   * @returns {void}
   */
  const handleAdd = (): void => {
    const form = formRef.current;

    if (!form || isPending) return;

    // 빈 값 체크 (화면 순서대로 첫 번째 빈 항목에서 중단)
    const { values, empty } = readFontFields(form);

    if (empty) {
      setAlerts((prev) => ({ ...prev, [empty.field.key]: "empty" }));
      empty.input?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    startTransition(async () => {
      try {
        const res = await adminAddFont(values);

        setResult(res.ok ? "success" : "fail");
      } catch {
        setResult("fail");
      } finally {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  };

  return (
    <div className="w-full px-4 flex flex-col justify-center items-center text-theme-2 dark:text-theme-w">
      <div className="max-w-180 w-full flex flex-col justify-center my-16 lg:my-24 mt-8 lg:mt-16">
        <h2 className="text-2xl font-bold mb-6">폰트 추가</h2>
        <div id="add-btn-success" className="w-full">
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
                  {result === "success"
                    ? "폰트가 추가되었습니다."
                    : "폰트를 추가하는데 실패했습니다."}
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
        </div>
        <div className="w-full p-5 rounded-lg bg-theme-e dark:bg-theme-d-3 drop-shadow-default dark:drop-shadow-dark">
          <form
            ref={formRef}
            onSubmit={(e) => e.preventDefault()}
            className="flex flex-col"
          >
            <FontFormFields
              alerts={alerts}
              onFieldChange={(key) =>
                setAlerts((prev) => ({ ...prev, [key]: "" }))
              }
            />
          </form>
          <Button marginTop={1}>
            <button
              type="button"
              onClick={handleAdd}
              disabled={isPending}
              className="w-full h-full"
            >
              {isPending ? (
                <span className="loader border-2 border-theme-h-e dark:border-theme-d-6 border-b-theme-h-1 dark:border-b-theme-f-8 w-4 h-4"></span>
              ) : (
                "추가하기"
              )}
            </button>
          </Button>
        </div>
      </div>
    </div>
  );
}
