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
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useTransition,
} from "react";
import { adminReplyIssue } from "../../functions/fnApiAdmin";

/**
 * =====================================================================
 *  상수 선언부
 * =====================================================================
 */
// 문의 유형 표시명
const ISSUE_TYPE_LABELS: Record<string, string> = {
  font: "폰트 관련 제보",
  bug: "버그 관련 제보",
};

interface IProps {
  issue: IIssue;
}

export default function AdminIssuePage({ issue }: IProps) {
  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  const formRef = useRef<HTMLFormElement>(null);
  const viewerRef = useRef<HTMLDivElement>(null);

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [issueClosed, setIssueClosed] = useState(issue.issue_closed);
  const [txtAlert, setTxtAlert] = useState("");
  const [result, setResult] = useState<"" | "success" | "fail">("");
  // 확대해서 보고 있는 이미지 (images 배열의 인덱스)
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const [isPending, startTransition] = useTransition();
  const isViewerOpen = viewerIndex !== null;
  // 첨부한 이미지 (번호 유지)
  const images = [1, 2, 3, 4, 5]
    .map((n) => ({
      n,
      src: issue[`issue_img_${n}` as keyof IIssue] as string,
    }))
    .filter((img) => img.src !== "null");

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 이미지 확대 닫기
   */
  const closeViewer = (): void => setViewerIndex(null);

  /**
   * 이전 이미지
   */
  const showPrev = (): void => {
    setViewerIndex((prev) => (prev !== null && prev > 0 ? prev - 1 : prev));
  };

  /**
   * 다음 이미지
   */
  const showNext = (): void => {
    setViewerIndex((prev) =>
      prev !== null && prev < images.length - 1 ? prev + 1 : prev,
    );
  };

  /**
   * 답변하기
   * 1. 답변 완료 비활성화 시 DB에만 저장
   * 2. 답변 완료 활성화 시 DB 저장 후 메일 전송
   */
  const handleReply = (): void => {
    if (isPending) return;

    const textarea = formRef.current?.elements.namedItem(
      "answer",
    ) as HTMLTextAreaElement | null;
    const answer = textarea?.value ?? "";

    if (answer.trim() === "") {
      setTxtAlert("empty");
      return;
    }

    startTransition(async () => {
      try {
        const res = await adminReplyIssue({
          issue_id: issue.issue_id,
          issue_reply: answer,
          issue_closed: issueClosed,
          issue_closed_type: "Closed",
          email: issue.issue_email,
          content: issue.issue_content,
          reply: answer,
        });

        setResult(res.ok ? "success" : "fail");
      } catch {
        setResult("fail");
      } finally {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  };

  /**
   * 이미지 영역 외 클릭 (항상 최신 상태 참조)
   */
  const onClickOutside = useEffectEvent((e: MouseEvent): void => {
    if (viewerRef.current && !viewerRef.current.contains(e.target as Node)) {
      closeViewer();
    }
  });

  /**
   * 키보드 이벤트 (항상 최신 상태 참조)
   */
  const onKeydown = useEffectEvent((e: KeyboardEvent): void => {
    // 한글 입력 중 이벤트 방지
    if (e.isComposing) return;

    switch (e.key) {
      case "ArrowLeft":
        e.preventDefault();
        showPrev();
        break;

      case "ArrowRight":
        e.preventDefault();
        showNext();
        break;

      case "Escape":
        closeViewer();
        break;
    }
  });

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  // 이미지 확대 중에만 이벤트 등록
  useEffect(() => {
    if (!isViewerOpen) return;

    document.addEventListener("mouseup", onClickOutside);
    window.addEventListener("keydown", onKeydown);

    return () => {
      document.removeEventListener("mouseup", onClickOutside);
      window.removeEventListener("keydown", onKeydown);
    };
  }, [isViewerOpen]);

  // 이미지 확대 중에는 body 스크롤 잠금
  useEffect(() => {
    if (!isViewerOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isViewerOpen]);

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
                    ? "답변이 완료되었습니다."
                    : "답변 전송에 실패했습니다."}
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
            ref={formRef}
            onSubmit={(e: React.FormEvent<HTMLFormElement>) =>
              e.preventDefault()
            }
            className="w-full p-5 rounded-lg bg-theme-e dark:bg-theme-d-3 drop-shadow-default dark:drop-shadow-dark"
          >
            <TextInput
              value={ISSUE_TYPE_LABELS[issue.issue_type] ?? "기타 문의 사항"}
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
              {images.length > 0 ? (
                <div className="w-full flex justify-center items-center gap-x-2.5 my-6">
                  {images.map(({ n, src }, index) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setViewerIndex(index)}
                      onMouseDown={(e) => onMouseDown(e, 0.9, true)}
                      onMouseUp={onMouseUp}
                      onMouseOut={onMouseOut}
                      className="w-24 h-28 relative"
                    >
                      <Image
                        src={src}
                        alt={`첨부한 이미지 ${n}`}
                        fill
                        sizes="100%"
                        priority
                        referrerPolicy="no-referrer"
                        id={`img_${n}`}
                        className="rounded-lg border-2 border-theme-b dark:border-theme-d-6 object-cover cursor-pointer"
                      />
                    </button>
                  ))}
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
                onChange={(_, checked) => setIssueClosed(checked)}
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
              onchange={() => setTxtAlert("")}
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
              <button
                type="button"
                onClick={handleReply}
                disabled={isPending}
                className="w-full h-full"
              >
                {isPending ? (
                  <span className="loader border-2 border-theme-h-e dark:border-theme-d-6 border-b-theme-h-1 dark:border-b-theme-f-8 w-4 h-4"></span>
                ) : (
                  "답변하기"
                )}
              </button>
            </Button>
          </form>
        </div>
      </div>

      {/* 이미지 확대 */}
      <AnimatePresence>
        {isViewerOpen && (
          <Motion
            type="zoomIn"
            className="fixed z-40 left-0 top-0 backdrop-blur bg-blur-theme w-full h-full flex justify-center items-center"
          >
            <div ref={viewerRef} className="relative flex items-center">
              <button
                type="button"
                onClick={closeViewer}
                onMouseDown={(e) => onMouseDown(e, 0.9, true)}
                onMouseUp={onMouseUp}
                onMouseOut={onMouseOut}
                aria-label="닫기"
                className="w-8 h-8 lg:w-10 lg:h-10 rounded-full hover:bg-theme-d hover:dark:bg-theme-d-4 absolute right-23 tlg:right-16 tsm:right-10 -top-12 tlg:-top-10 flex justify-center items-center"
              >
                <i className="text-2xl fa-solid fa-xmark"></i>
              </button>
              <button
                type="button"
                onClick={showPrev}
                onMouseDown={(e) => onMouseDown(e, 0.9, true)}
                onMouseUp={onMouseUp}
                onMouseOut={onMouseOut}
                aria-label="이전 이미지"
                className="w-8 h-8 lg:w-10 lg:h-10 rounded-full hover:bg-theme-d hover:dark:bg-theme-d-4 mr-15 tlg:mr-10 tsm:mr-4 flex justify-center items-center"
              >
                <i className="text-2xl -translate-x-px fa-solid fa-angle-left"></i>
              </button>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={images[viewerIndex ?? 0]?.src}
                alt="이미지 미리보기"
                className="w-150 tlg:w-105 tsm:w-75 rounded-lg"
              />
              <button
                type="button"
                onClick={showNext}
                onMouseDown={(e) => onMouseDown(e, 0.9, true)}
                onMouseUp={onMouseUp}
                onMouseOut={onMouseOut}
                aria-label="다음 이미지"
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
