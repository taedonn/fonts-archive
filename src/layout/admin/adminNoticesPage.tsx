"use client";

import useAlert from "@/customHooks/useAlert";
import Button from "@/modules/button";
import TextArea from "@/modules/textArea";
import TextInput from "@/modules/textInput";
import dateUtil from "@/utils/dateUtil";
import { Switch } from "@mui/material";
import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { adminEditNotice } from "../../functions/fnApiAdmin";

/**
 * =====================================================================
 *  인터페이스 선언부
 * =====================================================================
 */
interface IProps {
  notice: INotice;
}

/**
 * =====================================================================
 *  상수 선언부
 * =====================================================================
 */
const CREATED_DATE_STATE_MSG: IStateMsg[] = [
  { state: "", msg: "" },
  { state: "empty", msg: "생성 날짜를 입력해 주세요." },
];

const UPDATED_DATE_STATE_MSG: IStateMsg[] = [
  { state: "", msg: "" },
  { state: "empty", msg: "수정 날짜를 입력해 주세요." },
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
 * 메인 컴포넌트
 */
export default function AdminNoticesPage({ notice }: IProps) {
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
  const [createdDateAlert, setCreatedDateAlert] = useState<string>("");
  const [updatedDateAlert, setUpdatedDateAlert] = useState<string>("");
  const [titleAlert, setTitleAlert] = useState<string>("");
  const [contentAlert, setContentAlert] = useState<string>("");
  const [isShow, setIsShow] = useState<boolean>(notice.notice_show_type);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 변경 이벤트 핸들러
   */
  const handleToggleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>): void => {
      setIsShow(e.target.checked);
    },
    [],
  );

  const handleCreatedDateChange = useCallback((): void => {
    setCreatedDateAlert("");
  }, []);

  const handleUpdatedDateChange = useCallback((): void => {
    setUpdatedDateAlert("");
  }, []);

  const handleTitleChange = useCallback((): void => {
    setTitleAlert("");
  }, []);

  const handleContentChange = useCallback((): void => {
    setContentAlert("");
  }, []);

  /**
   * 공지사항 수정 이벤트 핸들러
   */
  const handleBtnClick = async (): Promise<void> => {
    if (isSubmittingRef.current) return;

    const createdDate = document.getElementById(
      "created_date",
    ) as HTMLInputElement | null;
    const updatedDate = document.getElementById(
      "updated_date",
    ) as HTMLInputElement | null;
    const title = document.getElementById("title") as HTMLInputElement | null;
    const content = document.getElementById(
      "content",
    ) as HTMLTextAreaElement | null;

    if (!createdDate || !updatedDate || !title || !content) return;

    if (createdDate.value === "") {
      setCreatedDateAlert("empty");
      return;
    }

    if (updatedDate.value === "") {
      setUpdatedDateAlert("empty");
      return;
    }

    if (title.value === "") {
      setTitleAlert("empty");
      return;
    }

    if (content.value === "") {
      setContentAlert("empty");
      return;
    }

    isSubmittingRef.current = true;
    setIsLoading(true);

    try {
      const res = await adminEditNotice({
        id: notice.notice_id,
        show_type: isShow,
        created_date: new Date(createdDate.value),
        updated_date: new Date(updatedDate.value),
        title: title.value,
        content: content.value,
      });

      if (res.ok) showAlert("success", "공지 수정이 완료되었습니다.");
      else showAlert("fail", "공지 수정에 실패했습니다.");
    } catch {
      showAlert("fail", "공지 수정에 실패했습니다.");
    } finally {
      isSubmittingRef.current = false;
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full px-4 flex flex-col justify-center items-center text-theme-2 dark:text-theme-w">
      <div className="relative max-w-180 w-full flex flex-col justify-center my-16 lg:my-24 mt-8 lg:mt-16">
        <Link
          href="/admin/notices/list"
          className="absolute left-0 -top-10 hidden lg:block border-b border-transparent text-sm text-theme-5 dark:text-theme-d-c hover:text-theme-2 hover:dark:text-theme-w hover:border-b-theme-2 hover:dark:border-b-theme-w"
        >
          <div className="inline-block mr-1">&#60;</div> 목록으로 돌아가기
        </Link>
        <h2 className="text-2xl font-bold mb-6">공지 수정</h2>
        <div className="w-full p-5 rounded-lg bg-theme-e dark:bg-theme-d-3 drop-shadow-default dark:drop-shadow-dark">
          <div className="font-medium">숨김 여부</div>
          <div className="w-max h-12 rounded-lg mt-2 px-3.5 flex items-center text-sm bg-theme-d dark:bg-theme-d-4">
            <div className="mr-1.5">숨김</div>
            <Switch
              checked={isShow}
              onChange={handleToggleChange}
              size="small"
            />
            <div
              className={`${isShow ? "text-theme-h-1 dark:text-theme-f-8" : ""} ml-1.5`}
            >
              보임
            </div>
          </div>
          <div className="flex gap-3 mt-8">
            <div className="w-40 relative">
              <TextInput
                onchange={handleCreatedDateChange}
                state={createdDateAlert}
                stateMsg={CREATED_DATE_STATE_MSG}
                value={dateUtil.setDate(notice.notice_created_at, "YYYY-MM-DD")}
                id="created_date"
                tabindex={1}
                placeholder="YYYY-MM-DD"
                label="생성 날짜"
              />
            </div>
            <div className="w-40 relative">
              <TextInput
                onchange={handleUpdatedDateChange}
                state={updatedDateAlert}
                stateMsg={UPDATED_DATE_STATE_MSG}
                value={dateUtil.setDate(notice.notice_updated_at, "YYYY-MM-DD")}
                id="updated_date"
                tabindex={2}
                placeholder="YYYY-MM-DD"
                label="수정 날짜"
              />
            </div>
          </div>
          <div className="w-full h-px my-6 bg-theme-b dark:bg-theme-d-6"></div>
          <TextInput
            onchange={handleTitleChange}
            state={titleAlert}
            stateMsg={TITLE_STATE_MSG}
            value={notice.notice_title}
            id="title"
            tabindex={3}
            placeholder="제목을 입력해 주세요."
            label="제목"
          />
          <TextArea
            onchange={handleContentChange}
            state={contentAlert}
            stateMsg={CONTENT_STATE_MSG}
            value={notice.notice_content}
            id="content"
            tabindex={4}
            placeholder="내용을 입력해 주세요."
            label="내용"
            marginTop={2}
          />
          <Button marginTop={1}>
            <button
              type="button"
              onClick={handleBtnClick}
              disabled={isLoading}
              className="w-full h-full"
            >
              {isLoading ? (
                <span className="loader border-2 border-theme-h-e dark:border-theme-d-6 border-b-theme-h-1 dark:border-b-theme-f-8 w-4 h-4"></span>
              ) : (
                "수정하기"
              )}
            </button>
          </Button>
        </div>
      </div>
    </div>
  );
}
