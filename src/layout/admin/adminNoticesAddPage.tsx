"use client";

import TextArea from "@/modules/textArea";
import TextInput from "@/modules/textInput";
import { useState } from "react";
import { adminAddNotice } from "../../functions/fnApiAdmin";
import Button from "../../modules/button";
import SelectBox from "../../modules/selectBox";

export default function AdminNoticesAddPage() {
  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [titleAlert, setTitleAlert] = useState<string>("");
  const [contentAlert, setContentAlert] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isAlerted, setIsAlerted] = useState<string>("");
  const [option, setOption] = useState<string>("service");

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 변경 이벤트 핸들러
   */
  const handleTitleChange = () => {
    setTitleAlert("");
  };
  const handleContentChange = () => {
    setContentAlert("");
  };
  const handleSelectBoxChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setOption(e.target.value);
  };

  /**
   * 업로드 실패 시
   * @returns {void}
   */
  const uploadOnFail = (): void => {
    setIsAlerted("fail");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /**
   * 업로드 성공 시
   * @returns {void}
   */
  const uploadOnSuccess = (): void => {
    resetForm();
    setIsAlerted("success");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /**
   * 업로드 성공 시 폼 초기화
   * @returns {void}
   */
  const resetForm = (): void => {
    const title = document.getElementById("title") as HTMLInputElement;
    const content = document.getElementById("content") as HTMLTextAreaElement;
    title.value = "";
    content.value = "";
  };

  /**
   * 알럿 닫기
   * @returns {void}
   */
  const handleAlertClose = (): void => {
    setIsAlerted("");
  };

  /**
   * 공지사항 추가 이벤트 핸들러
   * @returns {Promise<void>}
   */
  const handleSubmit = async (): Promise<void> => {
    const title = document.getElementById("title") as HTMLInputElement;
    const content = document.getElementById("content") as HTMLTextAreaElement;

    if (title.value === "") {
      setTitleAlert("empty");
      window.scrollTo({ top: title.offsetTop, behavior: "smooth" });
    } else if (content.value === "") {
      setContentAlert("empty");
      window.scrollTo({ top: content.offsetTop, behavior: "smooth" });
    } else {
      setIsLoading(true);

      try {
        const res = await adminAddNotice({
          notice_type: option,
          notice_title: title.value,
          notice_content: content.value,
        });

        if (res.ok) {
          uploadOnSuccess();
        } else {
          uploadOnFail();
        }
      } catch {
        uploadOnFail();
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="w-full px-4 flex flex-col justify-center items-center text-theme-2 dark:text-theme-w">
      <div className="max-w-180 w-full flex flex-col justify-center my-16 lg:my-24 mt-8 lg:mt-16">
        <h2 className="text-2xl font-bold mb-6">공지 추가</h2>
        <div id="is-issued" className="w-full">
          {isAlerted === "success" ? (
            <div className="w-full h-10 px-2.5 mb-3 flex justify-between items-center rounded-lg border-2 border-theme-h-1 dark:border-theme-f-8 text-xs bg-theme-h-1/20 dark:bg-theme-f-8/20">
              <div className="flex items-center">
                <i className="text-sm text-theme-h-1 dark:text-theme-f-8 fa-regular fa-bell"></i>
                <div className="ml-2">공지 추가에 성공했습니다.</div>
              </div>
              <div
                onClick={handleAlertClose}
                className="flex justify-center items-center cursor-pointer"
              >
                <i className="text-sm fa-solid fa-xmark"></i>
              </div>
            </div>
          ) : isAlerted === "fail" ? (
            <div className="w-full h-10 px-2.5 mb-3 flex justify-between items-center rounded-lg border-2 border-theme-h-r text-xs bg-theme-h-r/20">
              <div className="flex items-center">
                <i className="text-sm text-theme-h-r fa-regular fa-bell"></i>
                <div className="ml-2">
                  공지 추가에 실패했습니다. 잠시 후 다시 시도해 주세요.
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
            <></>
          )}
        </div>
        <div className="w-full p-5 rounded-lg bg-theme-e dark:bg-theme-d-3 drop-shadow-default dark:drop-shadow-dark">
          <div className="w-full flex flex-col">
            <SelectBox
              title="공지 종류"
              icon="bi-send"
              value="type"
              select={option}
              options={[
                { value: "service", name: "서비스" },
                { value: "font", name: "폰트" },
              ]}
              optionChange={handleSelectBoxChange}
            />
            <TextInput
              onchange={handleTitleChange}
              state={titleAlert}
              stateMsg={[
                { state: "", msg: "" },
                { state: "empty", msg: "제목을 입력해 주세요." },
              ]}
              id="title"
              tabindex={1}
              placeholder="공지 제목을 입력해 주세요."
              label="공지 제목"
              marginTop={2}
            />
            <TextArea
              onchange={handleContentChange}
              state={contentAlert}
              stateMsg={[
                { state: "", msg: "" },
                { state: "empty", msg: "내용을 입력해 주세요." },
              ]}
              id="content"
              tabindex={2}
              placeholder="공지 내용을 입력해 주세요."
              label="공지 내용"
              marginTop={2}
            />
          </div>
          <Button marginTop={1}>
            <button onClick={handleSubmit} className="w-full h-full">
              {isLoading === true ? (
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
