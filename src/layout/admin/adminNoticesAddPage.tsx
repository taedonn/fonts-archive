"use client";

import TextArea from "@/modules/textArea";
import TextInput from "@/modules/textInput";
import { memo, useCallback, useRef, useState } from "react";
import { adminAddNotice } from "../../functions/fnApiAdmin";
import Button from "../../modules/button";
import SelectBox from "../../modules/selectBox";

/**
 * =====================================================================
 *  타입 선언부
 * =====================================================================
 */
type TNoticeType = "service" | "font";
type TAlertStatus = "" | "success" | "fail";
type TFieldAlert = "" | "empty";

interface INoticeTypeOption {
  value: TNoticeType;
  name: string;
}

interface IStateMsg {
  state: TFieldAlert;
  msg: string;
}

/**
 * =====================================================================
 *  상수 선언부
 * =====================================================================
 */
const NOTICE_TYPE_OPTIONS: INoticeTypeOption[] = [
  { value: "service", name: "서비스" },
  { value: "font", name: "폰트" },
];

const TITLE_STATE_MSG: IStateMsg[] = [
  { state: "", msg: "" },
  { state: "empty", msg: "제목을 입력해 주세요." },
];

const CONTENT_STATE_MSG: IStateMsg[] = [
  { state: "", msg: "" },
  { state: "empty", msg: "내용을 입력해 주세요." },
];

/**
 * 결과 알럿 배너 컴포넌트
 */
interface IAlertBannerProps {
  status: TAlertStatus;
  onClose: () => void;
}

const AlertBanner = memo(function AlertBanner({
  status,
  onClose,
}: IAlertBannerProps) {
  if (status === "") return null;

  const isSuccess = status === "success";

  return (
    <div
      role="alert"
      className={
        isSuccess
          ? "w-full h-10 px-2.5 mb-3 flex justify-between items-center rounded-lg border-2 border-theme-h-1 dark:border-theme-f-8 text-xs bg-theme-h-1/20 dark:bg-theme-f-8/20"
          : "w-full h-10 px-2.5 mb-3 flex justify-between items-center rounded-lg border-2 border-theme-h-r text-xs bg-theme-h-r/20"
      }
    >
      <div className="flex items-center">
        <i
          className={
            isSuccess
              ? "text-sm text-theme-h-1 dark:text-theme-f-8 fa-regular fa-bell"
              : "text-sm text-theme-h-r fa-regular fa-bell"
          }
        ></i>
        <div className="ml-2">
          {isSuccess
            ? "공지 추가에 성공했습니다."
            : "공지 추가에 실패했습니다. 잠시 후 다시 시도해 주세요."}
        </div>
      </div>
      <button
        type="button"
        aria-label="알림 닫기"
        onClick={onClose}
        className="flex justify-center items-center cursor-pointer"
      >
        <i className="text-sm fa-solid fa-xmark"></i>
      </button>
    </div>
  );
});

export default function AdminNoticesAddPage() {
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
  const [titleAlert, setTitleAlert] = useState<TFieldAlert>("");
  const [contentAlert, setContentAlert] = useState<TFieldAlert>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [alertStatus, setAlertStatus] = useState<TAlertStatus>("");
  const [option, setOption] = useState<TNoticeType>("service");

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
      setOption(e.target.value as TNoticeType);
    },
    [],
  );

  /**
   * 알럿 닫기
   */
  const handleAlertClose = useCallback((): void => {
    setAlertStatus("");
  }, []);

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
        setAlertStatus("success");
      } else {
        setAlertStatus("fail");
      }
    } catch {
      setAlertStatus("fail");
    } finally {
      isSubmittingRef.current = false;
      setIsLoading(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="w-full px-4 flex flex-col justify-center items-center text-theme-2 dark:text-theme-w">
      <div className="max-w-180 w-full flex flex-col justify-center my-16 lg:my-24 mt-8 lg:mt-16">
        <h2 className="text-2xl font-bold mb-6">공지 추가</h2>
        <div id="is-issued" className="w-full">
          <AlertBanner status={alertStatus} onClose={handleAlertClose} />
        </div>
        <div className="w-full p-5 rounded-lg bg-theme-e dark:bg-theme-d-3 drop-shadow-default dark:drop-shadow-dark">
          <div className="w-full flex flex-col">
            <SelectBox
              title="공지 종류"
              icon="bi-send"
              value="type"
              select={option}
              options={NOTICE_TYPE_OPTIONS}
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
