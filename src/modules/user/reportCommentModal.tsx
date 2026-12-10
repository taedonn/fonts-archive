import { onMouseDown, onMouseOut, onMouseUp } from "@/libs/common";
import Button from "@/modules/button";
import { ISearchFontDetailComments } from "@/types/fontTypes";
import { AnimatePresence } from "motion/react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { reportComment } from "../../functions/fnApiUser";
import Motion from "../motion";

interface IProps {
  display: boolean;
  close: () => void;
  font_id: number;
  user?: ISessionUser;
  comment_id: number;
  comment_user_no: number;
  update: (comments: ISearchFontDetailComments[]) => void;
}

export default function ReportCommentModal(props: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const { display, close, font_id, user, comment_id, comment_user_no, update } =
    props;

  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  const thisModal = useRef<HTMLDivElement>(null);
  const isSubmitting = useRef<boolean>(false);

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [reportTypes, setReportTypes] = useState({
    nickname: false,
    politics: false,
    swearing: false,
    etc: false,
  });
  const [reportText, setReportText] = useState<string>("");
  const [reportWarning, setReportWarning] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 신고 입력값 초기화
   * @returns {void}
   */
  const resetReport = useCallback((): void => {
    setReportTypes({
      nickname: false,
      politics: false,
      swearing: false,
      etc: false,
    });

    setReportText("");
    setReportWarning(false);
  }, []);

  /**
   * 신고 모달창 닫기
   * @returns {void}
   */
  const reportClose = useCallback((): void => {
    resetReport();
    close();
  }, [resetReport, close]);

  /**
   * 신고 항목 변경
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const handleReportTypeChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>): void => {
      const { name, checked } = e.target;

      setReportTypes((prev) => ({
        ...prev,
        [name]: checked,
      }));

      if (checked) {
        setReportWarning(false);
      }
    },
    [],
  );

  /**
   * 신고 사유 변경
   * @param {React.ChangeEvent<HTMLTextAreaElement>} e
   * @returns {void}
   */
  const handleReportTextChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>): void => {
      setReportText(e.target.value);
    },
    [],
  );

  /**
   * 알럿창 닫기
   * @returns {void}
   */
  const closeAlert = useCallback((): void => {
    setReportWarning(false);
  }, []);

  /**
   * 모달 바깥 영역 클릭 이벤트
   * @param {MouseEvent} e
   * @returns {void}
   */
  const handleClickOutside = useCallback(
    (e: MouseEvent): void => {
      if (thisModal.current && !thisModal.current.contains(e.target as Node)) {
        reportClose();
      }
    },
    [reportClose],
  );

  /**
   * 신고 사유
   * @param {React.ChangeEvent<HTMLTextAreaElement>} e
   * @returns {void}
   */
  const reportTextChk = (e: React.ChangeEvent<HTMLTextAreaElement>): void => {
    setReportText(e.target.value);
  };

  /**
   * 댓글 신고
   * @returns {Promise<void>}
   */
  const reportCommentByUser = useCallback(async (): Promise<void> => {
    if (isSubmitting.current) return;

    // 로그인 여부 검사
    if (user?.id == null) {
      setReportWarning(true);
      return;
    }

    // 신고 항목 검사
    const hasReportType = Object.values(reportTypes).some(Boolean);

    if (!hasReportType) {
      setReportWarning(true);
      return;
    }

    isSubmitting.current = true;
    setIsLoading(true);

    try {
      const res = await reportComment({
        font_id,
        user_id: user.id,
        comment_id,
        comment_user_no,
        report_nickname: reportTypes.nickname,
        report_politics: reportTypes.politics,
        report_swearing: reportTypes.swearing,
        report_etc: reportTypes.etc,
        report_text: reportText,
      });

      if (res.ok && res.comments) {
        update(res.comments);
        reportClose();
      }
    } catch (error) {
      console.error("댓글 신고 중 오류가 발생했습니다.", error);
    } finally {
      isSubmitting.current = false;
      setIsLoading(false);
    }
  }, [
    user,
    reportTypes,
    reportText,
    font_id,
    comment_id,
    comment_user_no,
    update,
    reportClose,
  ]);

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  /**
   * 모달 외부 클릭 및 키보드 이벤트
   */
  useEffect(() => {
    if (!display) return;

    const handleKeydown = (e: KeyboardEvent): void => {
      if (e.key === "Escape") {
        reportClose();
        return;
      }

      if (e.key === "Enter") {
        // textarea에서 Enter를 누르는 경우 줄바꿈을 허용
        if (e.target instanceof HTMLTextAreaElement && !e.ctrlKey) {
          return;
        }

        e.preventDefault();
        void reportCommentByUser();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeydown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeydown);
    };
  }, [display, handleClickOutside, reportClose, reportCommentByUser]);

  return (
    <AnimatePresence>
      {display && (
        <Motion
          type="zoomIn"
          className="w-full h-full fixed left-0 top-0 z-40 pt-24 tlg:pt-16 tlg:px-4 flex flex-col justify-start items-center backdrop-blur"
        >
          <div
            ref={thisModal}
            className="w-96 txs:w-full p-6 relative rounded-lg drop-shadow-default dark:drop-shadow-dark bg-theme-e dark:bg-theme-d-3"
          >
            <div className="w-full flex flex-col">
              <div className="font-medium text-theme-2 dark:text-theme-w">
                신고하기
              </div>
              <button
                onClick={close}
                onMouseDown={(e) => onMouseDown(e, 0.9, true)}
                onMouseUp={onMouseUp}
                onMouseOut={onMouseOut}
                className="w-8 h-8 absolute right-3 top-3 rounded-full text-theme-2 dark:text-theme-w hover:bg-theme-d hover:dark:bg-theme-d-6"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
              <div className="w-full mt-5 p-5 rounded-lg text-theme-2 dark:text-theme-w bg-theme-d dark:bg-theme-d-4">
                <h2 className="font-medium mb-4">
                  어떤 사유로 신고하시는지 알려주세요.
                </h2>
                <div className="flex flex-col">
                  <label
                    htmlFor="nickname"
                    className="flex items-center cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      name="nickname"
                      id="nickname"
                      className="hidden"
                      checked={reportTypes.nickname}
                      onChange={handleReportTypeChange}
                    />
                    {!reportTypes.nickname ? (
                      <i className="text-lg leading-none text-theme-h-1 dark:text-theme-f-8 fa-regular fa-square-check" />
                    ) : (
                      <i className="text-lg leading-none text-theme-h-1 dark:text-theme-f-8 fa-solid fa-square-check" />
                    )}
                    <div className="font-medium ml-2 select-none">
                      부적절한 닉네임
                    </div>
                  </label>
                  <div className="text-sm ml-6 mt-1 text-theme-5 dark:text-theme-d-c">
                    선정적이거나, 폭력적인 뜻이 내포된 닉네임
                  </div>
                  <label
                    htmlFor="politics"
                    className="mt-4 flex items-center cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      name="politics"
                      id="politics"
                      className="hidden"
                      checked={reportTypes.politics}
                      onChange={handleReportTypeChange}
                    />
                    {!reportTypes.politics ? (
                      <i className="text-lg leading-none text-theme-h-1 dark:text-theme-f-8 fa-regular fa-square-check" />
                    ) : (
                      <i className="text-lg leading-none text-theme-h-1 dark:text-theme-f-8 fa-solid fa-square-check" />
                    )}
                    <div className="font-medium ml-2 select-none">
                      선동적인 발언
                    </div>
                  </label>
                  <div className="text-sm ml-6 mt-1 text-theme-5 dark:text-theme-d-c">
                    정치적, 문화적으로 편향된 발언
                  </div>
                  <label
                    htmlFor="swearing"
                    className="mt-4 flex items-center cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      id="swearing"
                      name="swearing"
                      className="hidden"
                      checked={reportTypes.swearing}
                      onChange={handleReportTypeChange}
                    />
                    {!reportTypes.swearing ? (
                      <i className="text-lg leading-none text-theme-h-1 dark:text-theme-f-8 fa-regular fa-square-check" />
                    ) : (
                      <i className="text-lg leading-none text-theme-h-1 dark:text-theme-f-8 fa-solid fa-square-check" />
                    )}
                    <div className="font-medium ml-2 select-none">욕설</div>
                  </label>
                  <div className="text-sm ml-6 mt-1 text-theme-5 dark:text-theme-d-c">
                    공격적, 폭력적인 언어 사용
                  </div>
                  <label
                    htmlFor="etc"
                    className="mt-4 flex items-center cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      id="etc"
                      name="etc"
                      className="hidden"
                      checked={reportTypes.etc}
                      onChange={handleReportTypeChange}
                    />
                    {!reportTypes.etc ? (
                      <i className="text-lg leading-none text-theme-h-1 dark:text-theme-f-8 fa-regular fa-square-check" />
                    ) : (
                      <i className="text-lg leading-none text-theme-h-1 dark:text-theme-f-8 fa-solid fa-square-check" />
                    )}
                    <div className="font-medium ml-2 select-none">기타</div>
                  </label>
                  <div className="text-sm ml-6 mt-1 text-theme-5 dark:text-theme-d-c">
                    자세한 사유는 상세 입력칸에 적어주세요.
                  </div>
                  <textarea
                    onChange={reportTextChk}
                    placeholder="사유는 최대한 자세하게 기입해주세요..."
                    className="custom-sm-scrollbar w-full h-24 resize-none mt-4 px-3 py-2 text-sm border-2 rounded-lg bg-theme-e dark:bg-theme-d-3 border-theme-b dark:border-theme-d-6 focus:border-theme-h-1 focus:dark:border-theme-f-8 text-theme-2 dark:text-theme-w placeholder-theme-5 dark:placeholder-theme-d-c"
                  ></textarea>
                </div>
                {reportWarning && (
                  <div className="flex">
                    <div className="w-full h-10 px-2.5 mt-3 flex justify-between items-center rounded-lg border-2 border-theme-h-r text-xs text-theme-2 dark:text-theme-w bg-theme-h-r/20">
                      <div className="flex items-center">
                        <i className="text-sm text-theme-h-r fa-regular fa-bell"></i>
                        <div className="ml-2">
                          신고 사유를 하나 이상 선택해주세요.
                        </div>
                      </div>
                      <div
                        onClick={closeAlert}
                        className="flex justify-center items-center cursor-pointer"
                      >
                        <i className="text-sm text-theme-2 dark:text-theme-w fa-solid fa-xmark"></i>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <div className="flex justify-between gap-2 mt-4">
                <div className="w-1/2">
                  <Button color="gray">
                    <button onClick={reportClose} className="w-full h-full">
                      취소
                    </button>
                  </Button>
                </div>
                <div className="w-1/2">
                  <Button>
                    <button
                      onClick={reportCommentByUser}
                      className="w-full h-full"
                    >
                      {isLoading ? (
                        <span className="loader border-2 border-theme-h-e dark:border-theme-d-6 border-b-theme-h-1 dark:border-b-theme-f-8 w-4 h-4"></span>
                      ) : (
                        <>확인</>
                      )}
                    </button>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Motion>
      )}
    </AnimatePresence>
  );
}
