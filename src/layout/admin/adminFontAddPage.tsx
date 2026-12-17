"use client";

import useAlert from "@/customHooks/useAlert";
import { adminAddFont } from "@/functions/fnApiAdmin";
import Button from "@/modules/button";
import { FontFormFields, readFontFields } from "@/modules/font/fontFormFields";
import { useRef, useState, useTransition } from "react";

export default function AdminFontAddPage() {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  // 알럿
  const { showAlert } = useAlert();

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
  const [alerts, setAlerts] = useState<Partial<Record<TFontFieldKey, string>>>(
    {},
  );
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

        if (res.ok) showAlert("success", "폰트가 추가되었습니다.");
        else showAlert("fail", "폰트를 추가하는데 실패했습니다.");
      } catch {
        showAlert("fail", "폰트를 추가하는데 실패했습니다.");
      }
    });
  };

  return (
    <div className="w-full px-4 flex flex-col justify-center items-center text-theme-2 dark:text-theme-w">
      <div className="max-w-180 w-full flex flex-col justify-center my-16 lg:my-24 mt-8 lg:mt-16">
        <h2 className="text-2xl font-bold mb-6">폰트 추가</h2>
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
