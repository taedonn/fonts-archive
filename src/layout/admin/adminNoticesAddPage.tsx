"use client";

import useAlert from "@/customHooks/useAlert";
import { ADMIN_NOTICE_ADD_FILTERS } from "@/libs/constants";
import TextArea from "@/modules/textArea";
import TextInput from "@/modules/textInput";
import { useCallback, useRef, useState } from "react";
import { adminAddNotice } from "../../functions/fnApiAdmin";
import Button from "../../modules/button";
import SelectBox from "../../modules/selectBox";

/**
 * =====================================================================
 *  상수 선언부
 * =====================================================================
 */
const TITLE_STATE_MSG: IStateMsg[] = [
  { state: "", msg: "" },
  { state: "empty", msg: "제목을 입력해 주세요." },
];

const CONTENT_STATE_MSG: IStateMsg[] = [
  { state: "", msg: "" },
  { state: "empty", msg: "내용을 입력해 주세요." },
];

export default function AdminNoticesAddPage() {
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
  // 중복 제출 방지 (state는 다음 렌더링에 반영되므로 ref로 즉시 차단)
  const isSubmittingRef = useRef<boolean>(false);

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [titleAlert, setTitleAlert] = useState<string>("");
  const [contentAlert, setContentAlert] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [option, setOption] = useState<string>("service");

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 변경 이벤트 핸들러
   */
  const handleTitleChange = useCallback((): void => {
    setTitleAlert("");
  }, []);

  const handleContentChange = useCallback((): void => {
    setContentAlert("");
  }, []);

  const handleSelectBoxChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>): void => {
      setOption(e.target.value);
    },
    [],
  );

  /**
   * 업로드 성공 시 폼 초기화
   */
  const resetForm = (): void => {
    const title = document.getElementById("title") as HTMLInputElement | null;
    const content = document.getElementById(
      "content",
    ) as HTMLTextAreaElement | null;

    if (title) title.value = "";
    if (content) content.value = "";
  };

  /**
   * 공지사항 추가 이벤트 핸들러
   */
  const handleSubmit = async (): Promise<void> => {
    if (isSubmittingRef.current) return;

    const title = document.getElementById("title") as HTMLInputElement | null;
    const content = document.getElementById(
      "content",
    ) as HTMLTextAreaElement | null;

    if (!title || !content) return;

    if (title.value === "") {
      setTitleAlert("empty");
      window.scrollTo({ top: title.offsetTop, behavior: "smooth" });
      return;
    }

    if (content.value === "") {
      setContentAlert("empty");
      window.scrollTo({ top: content.offsetTop, behavior: "smooth" });
      return;
    }

    isSubmittingRef.current = true;
    setIsLoading(true);

    try {
      const res = await adminAddNotice({
        notice_type: option,
        notice_title: title.value,
        notice_content: content.value,
      });

      if (res.ok) {
        resetForm();
        showAlert("success", "공지 추가에 성공했습니다.");
      } else {
        showAlert("fail", "공지 추가에 실패했습니다. 잠시 후 다시 시도해 주세요.");
      }
    } catch {
      showAlert("fail", "공지 추가에 실패했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      isSubmittingRef.current = false;
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full px-4 flex flex-col justify-center items-center text-theme-2 dark:text-theme-w">
      <div className="max-w-180 w-full flex flex-col justify-center my-16 lg:my-24 mt-8 lg:mt-16">
        <h2 className="text-2xl font-bold mb-6">공지 추가</h2>
        <div className="w-full p-5 rounded-lg bg-theme-e dark:bg-theme-d-3 drop-shadow-default dark:drop-shadow-dark">
          <div className="w-full flex flex-col">
            <SelectBox
              title="공지 종류"
              icon="bi-send"
              value="type"
              select={option}
              options={ADMIN_NOTICE_ADD_FILTERS}
              optionChange={handleSelectBoxChange}
            />
            <TextInput
              onchange={handleTitleChange}
              state={titleAlert}
              stateMsg={TITLE_STATE_MSG}
              id="title"
              tabindex={1}
              placeholder="공지 제목을 입력해 주세요."
              label="공지 제목"
              marginTop={2}
            />
            <TextArea
              onchange={handleContentChange}
              state={contentAlert}
              stateMsg={CONTENT_STATE_MSG}
              id="content"
              tabindex={2}
              placeholder="공지 내용을 입력해 주세요."
              label="공지 내용"
              marginTop={2}
            />
          </div>
          <Button marginTop={1}>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isLoading}
              className="w-full h-full"
            >
              {isLoading ? (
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
