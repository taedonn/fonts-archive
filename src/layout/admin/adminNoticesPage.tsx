"use client";

import Button from "@/modules/button";
import TextArea from "@/modules/textArea";
import TextInput from "@/modules/textInput";
import dateUtil from "@/utils/dateUtil";
import { Switch } from "@mui/material";
import Link from "next/link";
import { useState } from "react";
import { adminEditNotice } from "../../functions/fnApiAdmin";

interface IProps {
  notice: INotice;
}

export default function AdminNoticesPage(props: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const { notice } = props;

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [isEdited, setIsEdited] = useState<string>("");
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
  const handleToggleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIsShow(e.target.checked);
  };
  const handleCreatedDateChange = () => {
    setCreatedDateAlert("");
  };
  const handleUpdatedDateChange = () => {
    setUpdatedDateAlert("");
  };
  const handleTitleChange = () => {
    setTitleAlert("");
  };
  const handleContentChange = () => {
    setContentAlert("");
  };

  /**
   * 답변 완료 시 알럿 노출
   * @returns {void}
   */
  const handleOnEdit = (): void => {
    setIsEdited("");
  };

  /**
   * 공지사항 수정 이벤트 핸들러
   * @returns {Promise<void>}
   */
  const handleBtnClick = async (): Promise<void> => {
    const createdDate = document.getElementById(
      "created_date",
    ) as HTMLInputElement;
    const updatedDate = document.getElementById(
      "updated_date",
    ) as HTMLInputElement;
    const title = document.getElementById("title") as HTMLInputElement;
    const content = document.getElementById("content") as HTMLTextAreaElement;

    if (createdDate.value === "") {
      setCreatedDateAlert("empty");
    } else if (updatedDate.value === "") {
      setUpdatedDateAlert("empty");
    } else if (title.value === "") {
      setTitleAlert("empty");
    } else if (content.value === "") {
      setContentAlert("empty");
    } else {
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

        if (res.ok) {
          setIsEdited("success");
        } else {
          setIsEdited("fail");
        }
      } catch {
        setIsEdited("fail");
      } finally {
        setIsLoading(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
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
        <div id="reply-success" className="w-full">
          {isEdited === "success" ? (
            <div className="w-full h-10 px-2.5 mb-3 flex justify-between items-center rounded-lg border-2 border-theme-h-1 dark:border-theme-f-8 text-xs bg-theme-h-1/20 dark:bg-theme-f-8/20">
              <div className="flex items-center">
                <i className="text-sm text-theme-h-1 dark:text-theme-f-8 fa-regular fa-bell"></i>
                <div className="ml-2">공지 수정이 완료되었습니다.</div>
              </div>
              <div
                onClick={handleOnEdit}
                className="flex justify-center items-center cursor-pointer"
              >
                <i className="text-sm fa-solid fa-xmark"></i>
              </div>
            </div>
          ) : isEdited === "fail" ? (
            <div className="w-full h-10 px-2.5 mb-3 flex justify-between items-center rounded-lg border-2 border-theme-h-r text-xs bg-theme-h-r/20">
              <div className="flex items-center">
                <i className="text-sm text-theme-h-r fa-regular fa-bell"></i>
                <div className="ml-2">공지 수정에 실패했습니다.</div>
              </div>
              <div
                onClick={handleOnEdit}
                className="flex justify-center items-center cursor-pointer"
              >
                <i className="text-sm fa-solid fa-xmark"></i>
              </div>
            </div>
          ) : (
            <></>
          )}
        </div>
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
                stateMsg={[
                  { state: "", msg: "" },
                  { state: "empty", msg: "생성 날짜를 입력해 주세요." },
                ]}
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
                stateMsg={[
                  { state: "", msg: "" },
                  { state: "empty", msg: "생성 날짜를 입력해 주세요." },
                ]}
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
            stateMsg={[
              { state: "", msg: "" },
              { state: "empty", msg: "제목을 입력해 주세요." },
            ]}
            value={notice.notice_title}
            id="title"
            tabindex={3}
            placeholder="제목을 입력해 주세요."
            label="제목"
          />
          <TextArea
            onchange={handleContentChange}
            state={contentAlert}
            stateMsg={[
              { state: "", msg: "" },
              { state: "empty", msg: "내용을 입력해 주세요." },
            ]}
            value={notice.notice_content}
            id="content"
            tabindex={4}
            placeholder="내용을 입력해 주세요."
            label="내용"
            marginTop={2}
          />
          <Button marginTop={1}>
            <button onClick={handleBtnClick} className="w-full h-full">
              {isLoading ? (
                <span className="loader border-2 border-theme-h-e dark:border-theme-d-6 border-b-theme-h-1 dark:border-b-theme-f-8 w-4 h-4"></span>
              ) : (
                <>수정하기</>
              )}
            </button>
          </Button>
        </div>
      </div>
    </div>
  );
}
