"use client";

import { onMouseDown, onMouseOut, onMouseUp } from "@/libs/common";
import Button from "@/modules/button";
import Motion from "@/modules/motion";
import TextArea from "@/modules/textArea";
import TextInput from "@/modules/textInput";
import dateUtil from "@/utils/dateUtil";
import { Switch } from "@mui/material";
import { AnimatePresence } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { adminReplyIssue } from "../../functions/fnApiAdmin";

interface IProps {
  issue: IIssue;
}

export default function AdminIssuePage(props: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const { issue } = props;

  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  const imgRef = useRef<HTMLDivElement>(null);

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [replySuccess, setReplySuccess] = useState<string>("");
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [focusedImg, setFocusedImg] = useState<string>("");
  const [txtAlert, setTxtAlert] = useState<string>("");
  const [issueClosed, setIssueClosed] = useState<boolean>(issue.issue_closed);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 이미지 영역 포커스 이벤트 핸들러
   * @param {React.MouseEvent<HTMLImageElement>} e
   * @returns {void}
   */
  const handleOnImgFocus = (e: React.MouseEvent<HTMLImageElement>): void => {
    const imgNum = e.currentTarget.id.split("_").pop();
    if (imgNum === "1") {
      setFocusedImg(issue.issue_img_1);
    } else if (imgNum === "2") {
      setFocusedImg(issue.issue_img_2);
    } else if (imgNum === "3") {
      setFocusedImg(issue.issue_img_3);
    } else if (imgNum === "4") {
      setFocusedImg(issue.issue_img_4);
    } else if (imgNum === "5") {
      setFocusedImg(issue.issue_img_5);
    }
    setIsFocused(true);
    document.body.style.overflow = "hidden";
  };

  /**
   * 이미지 영역 포커스 아웃 이벤트 핸들러
   * @returns {void}
   */
  const handleOffImgFocus = useCallback((): void => {
    setIsFocused(false);
    document.body.style.overflow = "auto";
  }, []);

  /**
   * 왼쪽 화살표 클릭 이벤트 핸들러
   * @returns {void}
   */
  const handleImgPrev = useCallback((): void => {
    const imgNum = focusedImg
      .split(`/issue-${issue.issue_id}-`)[1]
      .split(".")[0];

    if (!imgNum || !Number.isFinite(imgNum)) return;

    const prevNum = Number(imgNum) - 1;
    if (prevNum >= 1) {
      setFocusedImg(issue[`issue_img_${prevNum}` as keyof IIssue] as string);
    }
  }, [focusedImg, issue]);

  /**
   * 오른쪽 화살표 클릭 이벤트 핸들러
   * @returns {void}
   */
  const handleImgNext = useCallback((): void => {
    const imgNum = focusedImg.split("/issue-")[1].split("-")[1].split(".")[0];

    if (!imgNum || !Number.isFinite(imgNum)) return;

    const nextNum = Number(imgNum) + 1;
    if (nextNum <= issue.issue_img_length && nextNum <= 5) {
      setFocusedImg(issue[`issue_img_${nextNum}` as keyof IIssue] as string);
    }
  }, [focusedImg, issue]);

  /**
   * 이슈 닫기/열기
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const handleToggleChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setIssueClosed(e.target.checked);
  };

  /**
   * 텍스트 에리어 변경사항 있을 때 알럿 해제
   * @returns {void}
   */
  const handleTextAreaOnChange = (): void => {
    setTxtAlert("");
  };

  /**
   * 답변하기
   * @returns {Promise<void>}
   */
  const handleBtnClick = async (): Promise<void> => {
    const txt = document.getElementById("answer") as HTMLTextAreaElement;

    if (txt.value === "") {
      setTxtAlert("empty");
    } else {
      setIsLoading(true);

      /**
       * 1. 답변 완료 비활성화 시 DB에만 저장
       * 2. 답변 완료 활성화 시 DB 저장 후 메일 전송
       */
      try {
        const res = await adminReplyIssue({
          issue_id: issue.issue_id,
          issue_reply: txt.value,
          issue_closed: issueClosed,
          issue_closed_type: "Closed",
          email: issue.issue_email,
          content: issue.issue_content,
          reply: txt.value,
        });

        if (res.ok) setReplySuccess("success");
        else setReplySuccess("fail");
      } catch {
        setReplySuccess("fail");
      } finally {
        setIsLoading(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  };

  /**
   * 답변 완료 시 알럿 노출
   * @returns {void}
   */
  const handleOnReplyClose = (): void => {
    setReplySuccess("");
  };

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  useEffect(() => {
    /**
     * 이미지 영역 외 클릭 이벤트 핸들러
     * @param {MouseEvent} e
     * @returns {void}
     */
    const handleClickOutside = (e: MouseEvent): void => {
      if (imgRef.current && !imgRef.current.contains(e.target as Node)) {
        setIsFocused(false);
        document.body.style.overflow = "auto";
      }
    };

    document.addEventListener("mouseup", handleClickOutside);
    return () => document.removeEventListener("mouseup", handleClickOutside);
  }, []);

  useEffect(() => {
    const handleKeydown = (e: KeyboardEvent) => {
      // 한글 입력 중 이벤트 방지
      if (e.isComposing || !isFocused) return;

      switch (e.key) {
        case "ArrowLeft":
          handleImgPrev();
          e.preventDefault();
          break;

        case "ArrowRight":
          handleImgNext();
          e.preventDefault();
          break;

        case "Escape":
          handleOffImgFocus();
          break;
      }
    };

    window.addEventListener("keydown", handleKeydown);
    return () => window.removeEventListener("keydown", handleKeydown);
  }, [isFocused, handleImgPrev, handleImgNext, handleOffImgFocus]);

  return (
    <>
      <div className="w-full px-4 flex flex-col justify-center items-center text-theme-2 dark:text-theme-w">
        <div className="relative max-w-180 w-full flex flex-col justify-center my-16 lg:my-24 mt-8 lg:mt-16">
          <Link
            href="/admin/issue/list"
            className="absolute left-0 -top-10 hidden lg:block border-b border-transparent text-sm text-theme-5 dark:text-theme-d-c hover:text-theme-2 hover:dark:text-theme-w hover:border-b-theme-2 hover:dark:border-b-theme-w"
          >
            <div className="inline-block mr-1">&#60;</div> 목록으로 돌아가기
          </Link>
          <h2 className="text-2xl font-bold mb-6">문의 사항</h2>
          <div className="mb-2.5 text-sm text-theme-5 dark:text-theme-d-c">
            {dateUtil.isSame(issue.issue_created_at, issue.issue_closed_at)
              ? dateUtil.setDate(issue.issue_created_at, "YYYY.MM.DD HH:mm") +
                "에 생성됨"
              : dateUtil.setDate(issue.issue_closed_at, "YYYY.MM.DD HH:mm") +
                "에 수정됨"}
          </div>
          {replySuccess === "success" ? (
            <div className="w-full h-10 px-2.5 mb-3 flex justify-between items-center rounded-lg border-2 border-theme-h-1 dark:border-theme-f-8 text-xs bg-theme-h-1/20 dark:bg-theme-f-8/20">
              <div className="flex items-center">
                <i className="text-sm text-theme-h-1 dark:text-theme-f-8 fa-regular fa-bell"></i>
                <div className="ml-2">답변이 완료되었습니다.</div>
              </div>
              <div
                onClick={handleOnReplyClose}
                className="flex justify-center items-center cursor-pointer"
              >
                <i className="text-sm fa-solid fa-xmark"></i>
              </div>
            </div>
          ) : replySuccess === "fail" ? (
            <div className="w-full h-10 px-2.5 mb-3 flex justify-between items-center rounded-lg border-2 border-theme-h-r text-xs bg-theme-h-r/20">
              <div className="flex items-center">
                <i className="text-sm text-theme-h-r fa-regular fa-bell"></i>
                <div className="ml-2">답변 전송에 실패했습니다.</div>
              </div>
              <div
                onClick={handleOnReplyClose}
                className="flex justify-center items-center cursor-pointer"
              >
                <i className="text-sm fa-solid fa-xmark"></i>
              </div>
            </div>
          ) : (
            <></>
          )}
          <div className="w-full p-5 rounded-lg bg-theme-e dark:bg-theme-d-3 drop-shadow-default dark:drop-shadow-dark">
            <TextInput
              value={
                issue.issue_type === "font"
                  ? "폰트 관련 제보"
                  : issue.issue_type === "bug"
                    ? "버그 관련 제보"
                    : "기타 문의 사항"
              }
              disabled
              id="type"
              tabindex={1}
              label="유형"
            />
            <TextInput
              value={issue.issue_title}
              disabled
              id="title"
              tabindex={2}
              label="제목"
              marginTop={2}
            />
            <TextInput
              value={issue.issue_email}
              disabled
              id="email"
              tabindex={3}
              label="이메일"
              marginTop={2}
            />
            <TextArea
              value={issue.issue_content}
              disabled
              id="content"
              tabindex={4}
              label="내용"
              marginTop={2}
            />
            <div className="mt-8 font-medium">첨부한 이미지</div>
            <div className="w-full min-h-24 flex items-center px-4 mt-2 rounded-lg bg-theme-d dark:bg-theme-d-4">
              {issue.issue_img_length > 0 ? (
                <div className="w-full flex justify-center items-center gap-x-2.5 my-6">
                  {issue.issue_img_1 !== "null" && (
                    <div
                      onMouseDown={(e) => onMouseDown(e, 0.9, true)}
                      onMouseUp={onMouseUp}
                      onMouseOut={onMouseOut}
                      className="w-24 h-28 relative"
                    >
                      <Image
                        src={issue.issue_img_1}
                        alt="첨부한 이미지 1"
                        fill
                        sizes="100%"
                        priority
                        referrerPolicy="no-referrer"
                        onClick={handleOnImgFocus}
                        id="img_1"
                        className="rounded-lg border-2 border-theme-b dark:border-theme-d-6 object-cover cursor-pointer"
                      />
                    </div>
                  )}
                  {issue.issue_img_2 !== "null" && (
                    <div
                      onMouseDown={(e) => onMouseDown(e, 0.9, true)}
                      onMouseUp={onMouseUp}
                      onMouseOut={onMouseOut}
                      className="w-24 h-28 relative"
                    >
                      <Image
                        src={issue.issue_img_2}
                        alt="첨부한 이미지 2"
                        fill
                        sizes="100%"
                        priority
                        referrerPolicy="no-referrer"
                        onClick={handleOnImgFocus}
                        id="img_2"
                        className="rounded-lg border-2 border-theme-b dark:border-theme-d-6 object-cover cursor-pointer"
                      />
                    </div>
                  )}
                  {issue.issue_img_3 !== "null" && (
                    <div
                      onMouseDown={(e) => onMouseDown(e, 0.9, true)}
                      onMouseUp={onMouseUp}
                      onMouseOut={onMouseOut}
                      className="w-24 h-28 relative"
                    >
                      <Image
                        src={issue.issue_img_3}
                        alt="첨부한 이미지 3"
                        fill
                        sizes="100%"
                        priority
                        referrerPolicy="no-referrer"
                        onClick={handleOnImgFocus}
                        id="img_3"
                        className="rounded-lg border-2 border-theme-b dark:border-theme-d-6 object-cover cursor-pointer"
                      />
                    </div>
                  )}
                  {issue.issue_img_4 !== "null" && (
                    <div
                      onMouseDown={(e) => onMouseDown(e, 0.9, true)}
                      onMouseUp={onMouseUp}
                      onMouseOut={onMouseOut}
                      className="w-24 h-28 relative"
                    >
                      <Image
                        src={issue.issue_img_4}
                        alt="첨부한 이미지 4"
                        fill
                        sizes="100%"
                        priority
                        referrerPolicy="no-referrer"
                        onClick={handleOnImgFocus}
                        id="img_4"
                        className="rounded-lg border-2 border-theme-b dark:border-theme-d-6 object-cover cursor-pointer"
                      />
                    </div>
                  )}
                  {issue.issue_img_5 !== "null" && (
                    <div
                      onMouseDown={(e) => onMouseDown(e, 0.9, true)}
                      onMouseUp={onMouseUp}
                      onMouseOut={onMouseOut}
                      className="w-24 h-28 relative"
                    >
                      <Image
                        src={issue.issue_img_5}
                        alt="첨부한 이미지 5"
                        fill
                        sizes="100%"
                        priority
                        referrerPolicy="no-referrer"
                        onClick={handleOnImgFocus}
                        id="img_5"
                        className="rounded-lg border-2 border-theme-b dark:border-theme-d-6 object-cover cursor-pointer"
                      />
                    </div>
                  )}
                </div>
              ) : (
                <div className="w-full h-24 flex justify-center items-center text-sm text-center">
                  첨부한 이미지가 없습니다.
                </div>
              )}
            </div>
            <div className="w-full h-px my-6 bg-theme-b dark:bg-theme-d-6"></div>
            <div className="font-medium">답변 여부</div>
            <div className="w-max h-12 rounded-lg mt-2 px-3.5 flex items-center text-sm bg-theme-d dark:bg-theme-d-4">
              <div className="mr-1.5">답변 중</div>
              <Switch
                checked={issueClosed}
                onChange={handleToggleChange}
                size="small"
              />
              <div
                className={`${
                  issueClosed ? "text-theme-h-1 dark:text-theme-f-8" : ""
                } ml-1.5`}
              >
                답변 완료
              </div>
            </div>
            <TextArea
              onchange={handleTextAreaOnChange}
              state={txtAlert}
              stateMsg={[
                { state: "", msg: "" },
                { state: "empty", msg: "답변 내용이 없습니다." },
              ]}
              value={issue.issue_reply}
              id="answer"
              tabindex={5}
              placeholder="답변을 입력해 주세요."
              label="답변"
              marginTop={2}
            />
            <Button marginTop={1}>
              <button onClick={handleBtnClick} className="w-full h-full">
                {isLoading ? (
                  <span className="loader border-2 border-theme-h-e dark:border-theme-d-6 border-b-theme-h-1 dark:border-b-theme-f-8 w-4 h-4"></span>
                ) : (
                  <>답변하기</>
                )}
              </button>
            </Button>
          </div>
        </div>
      </div>

      {/* 이미지 확대 */}
      <AnimatePresence>
        {isFocused && (
          <Motion
            type="zoomIn"
            className="fixed z-40 left-0 top-0 backdrop-blur bg-blur-theme w-full h-full flex justify-center items-center"
          >
            <div ref={imgRef} className="relative flex items-center">
              <button
                onClick={handleOffImgFocus}
                onMouseDown={(e) => onMouseDown(e, 0.9, true)}
                onMouseUp={onMouseUp}
                onMouseOut={onMouseOut}
                className="w-8 h-8 lg:w-10 lg:h-10 rounded-full hover:bg-theme-d hover:dark:bg-theme-d-4 absolute right-23 tlg:right-16 tsm:right-10 -top-12 tlg:-top-10 flex justify-center items-center"
              >
                <i className="text-2xl fa-solid fa-xmark"></i>
              </button>
              <button
                onClick={handleImgPrev}
                onMouseDown={(e) => onMouseDown(e, 0.9, true)}
                onMouseUp={onMouseUp}
                onMouseOut={onMouseOut}
                className="w-8 h-8 lg:w-10 lg:h-10 rounded-full hover:bg-theme-d hover:dark:bg-theme-d-4 mr-15 tlg:mr-10 tsm:mr-4 flex justify-center items-center"
              >
                <i className="text-2xl -translate-x-px fa-solid fa-angle-left"></i>
              </button>
              <img
                src={focusedImg}
                alt="이미지 미리보기"
                className="w-150 tlg:w-105 tsm:w-75 rounded-lg"
              />
              <button
                onClick={handleImgNext}
                onMouseDown={(e) => onMouseDown(e, 0.9, true)}
                onMouseUp={onMouseUp}
                onMouseOut={onMouseOut}
                className="w-8 h-8 lg:w-10 lg:h-10 rounded-full hover:bg-theme-d hover:dark:bg-theme-d-4 ml-15 tlg:ml-10 tsm:ml-4 flex justify-center items-center"
              >
                <i className="text-2xl translate-x-px fa-solid fa-angle-right"></i>
              </button>
            </div>
          </Motion>
        )}
      </AnimatePresence>
    </>
  );
}
