"use client";

import {
  createComment,
  createReply,
  updateComment,
} from "@/functions/fnApiUser";
import { onMouseDown, onMouseOut, onMouseUp } from "@/libs/common";
import DeleteCommentModal from "@/modules/user/deleteCommentModal";
import ReportCommentModal from "@/modules/user/reportCommentModal";
import { ISearchFontDetailComments } from "@/types/fontTypes";
import commUtil from "@/utils/commUtil";
import dateUtil from "@/utils/dateUtil";
import { AnimatePresence } from "motion/react";
import Image from "next/image";
import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";
import Motion from "../motion";

interface IProps {
  font: IFont;
  user?: ISessionUser;
  comment: ISearchFontDetailComments[];
  likedInput: boolean;
  likedNum: number;
}

export default function Comments(props: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const { font, user, comment, likedInput, likedNum } = props;
  const url = `https://fonts.taedonn.com/post/${font.font_family.replaceAll(
    " ",
    "+",
  )}`;

  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  const commentRef = useRef<HTMLTextAreaElement>(null);
  const shareExpandBtn = useRef<HTMLLabelElement>(null);
  const shareExpandContent = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [comments, setComments] = useState(comment);
  const [commentValue, setCommentValue] = useState("");
  const [commentFocus, setCommentFocus] = useState(false);
  const [isCommentLoading, setIsCommentLoading] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
  const [editValues, setEditValues] = useState<Record<number, string>>({});
  const [isEditLoading, setIsEditLoading] = useState(false);
  const [replyCommentId, setReplyCommentId] = useState<number | null>(null);
  const [replyValues, setReplyValues] = useState<Record<number, string>>({});
  const [isReplyLoading, setIsReplyLoading] = useState(false);
  const [deleteModalDisplay, setDeleteModalDisplay] = useState(false);
  const [reportModalDisplay, setReportModalDisplay] = useState(false);
  const [commentId, setCommentId] = useState(0);
  const [commentUserId, setCommentUserId] = useState(0);
  const [bundleId, setBundleId] = useState(0);
  const [shareExpand, setShareExpand] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  // 댓글 작성 버튼 활성화 여부
  const commentBtn = commentValue.trim().length > 0;

  /**
   * TextArea 높이 자동 조절
   * @param {React.SyntheticEvent<HTMLTextAreaElement>} e
   * @returns {void}
   */
  const handleHeightChange = useCallback(
    (e: React.SyntheticEvent<HTMLTextAreaElement>): void => {
      const textarea = e.currentTarget;

      textarea.style.height = "0px";
      textarea.style.height = `${textarea.scrollHeight + 4}px`;
    },
    [],
  );

  /**
   * 댓글 작성 포커스
   * @returns {void}
   */
  const commentOnFocus = useCallback((): void => {
    setCommentFocus(true);
  }, []);

  /**
   * 댓글 작성 포커스 아웃
   * @returns {void}
   */
  const commentOnBlur = useCallback((): void => {
    setCommentFocus(false);
  }, []);

  /**
   * 댓글 작성 내용 변경
   * @param {React.ChangeEvent<HTMLTextAreaElement>} e
   * @returns {void}
   */
  const commentOnChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>): void => {
      setCommentValue(e.target.value);
      handleHeightChange(e);
    },
    [handleHeightChange],
  );

  /**
   * 댓글 작성 취소
   * @returns {void}
   */
  const commentCancelBtnOnMouseDown = useCallback((): void => {
    setCommentValue("");
    commentRef.current?.blur();

    if (commentRef.current) {
      commentRef.current.style.height = "0px";
      commentRef.current.style.height = `${
        commentRef.current.scrollHeight + 4
      }px`;
    }
  }, []);

  /**
   * 댓글 생성
   * @returns {Promise<void>}
   */
  const newComment = useCallback(async (): Promise<void> => {
    if (!commentValue.trim() || !user || isCommentLoading) return;

    setIsCommentLoading(true);

    try {
      const res = await createComment({
        font_id: font.code,
        font_name: font.name,
        font_family: font.font_family,
        user_id: user.id,
        user_name: user.name,
        user_email: user.email,
        user_auth: user.provider,
        user_image:
          user.protected && user.provider !== "credentials"
            ? user.public_img
            : user.image,
        user_privacy: user.protected,
        comment: commentValue.trim(),
      });

      if (res.ok && res.comments) {
        setComments(res.comments);
        setCommentValue("");
        commentRef.current?.blur();

        if (commentRef.current) {
          commentRef.current.style.height = "0px";
          commentRef.current.style.height = `${
            commentRef.current.scrollHeight + 4
          }px`;
        }
      }
    } finally {
      setIsCommentLoading(false);
    }
  }, [commentValue, font, user, isCommentLoading]);

  /**
   * 댓글 삭제 모달 열기
   * @param {React.MouseEvent<HTMLButtonElement>} e
   * @returns {void}
   */
  const deleteCommentModalOpen = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>): void => {
      setCommentId(Number(e.currentTarget.dataset.comment));
      setBundleId(Number(e.currentTarget.dataset.bundle));
      setDeleteModalDisplay(true);
    },
    [],
  );

  /**
   * 댓글 삭제 모달 닫기
   * @returns {void}
   */
  const deleteCommentModalClose = useCallback((): void => {
    setDeleteModalDisplay(false);
  }, []);

  /**
   * 댓글 신고 모달 열기
   * @param {React.MouseEvent<HTMLButtonElement>} e
   * @returns {void}
   */
  const reportCommentModalOpen = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>): void => {
      setCommentId(commUtil.getIntFromStr(e.currentTarget.id));
      setCommentUserId(Number(e.currentTarget.dataset.user));
      setReportModalDisplay(true);
    },
    [],
  );

  /**
   * 댓글 신고 모달 닫기
   * @returns {void}
   */
  const reportCommentModalClose = useCallback((): void => {
    setReportModalDisplay(false);
  }, []);

  /**
   * 댓글 수정 열기/닫기
   * @param {number} id
   * @param {string} value
   * @returns {void}
   */
  const toggleCommentEdit = useCallback((id: number, value: string): void => {
    setEditingCommentId((prev) => {
      if (prev === id) return null;

      setEditValues((values) => ({
        ...values,
        [id]: value,
      }));

      return id;
    });
  }, []);

  /**
   * 댓글 수정 내용 변경
   * @param {number} id
   * @param {React.ChangeEvent<HTMLTextAreaElement>} e
   * @returns {void}
   */
  const commentEditOnChange = useCallback(
    (id: number, e: React.ChangeEvent<HTMLTextAreaElement>): void => {
      setEditValues((prev) => ({
        ...prev,
        [id]: e.target.value,
      }));

      handleHeightChange(e);
    },
    [handleHeightChange],
  );

  /**
   * 댓글 수정 취소
   * @returns {void}
   */
  const commentEditCancelBtnOnClick = useCallback((): void => {
    if (editingCommentId === null) return;

    setEditingCommentId(null);

    setEditValues((prev) => {
      const next = { ...prev };
      delete next[editingCommentId];
      return next;
    });
  }, [editingCommentId]);

  /**
   * 댓글 수정 API
   * @param {number} id
   * @returns {Promise<void>}
   */
  const editCommentAPIInit = useCallback(
    async (id: number): Promise<void> => {
      const value = editValues[id]?.trim();

      if (!value || isEditLoading) return;

      setIsEditLoading(true);

      try {
        const res = await updateComment({
          font_id: font.code,
          comment_id: id,
          comment: value,
        });

        if (res.ok && res.comments) {
          setComments(res.comments);
          setEditingCommentId(null);

          setEditValues((prev) => {
            const next = { ...prev };
            delete next[id];
            return next;
          });
        }
      } finally {
        setIsEditLoading(false);
      }
    },
    [editValues, font.code, isEditLoading],
  );

  /**
   * 답글 열기/닫기
   * @param {number} id
   * @returns {void}
   */
  const toggleReply = useCallback((id: number): void => {
    setReplyCommentId((prev) => {
      if (prev === id) return null;
      return id;
    });
  }, []);

  /**
   * 답글 내용 변경
   * @param {number} id
   * @param {React.ChangeEvent<HTMLTextAreaElement>} e
   * @returns {void}
   */
  const commentReplyOnChange = useCallback(
    (id: number, e: React.ChangeEvent<HTMLTextAreaElement>): void => {
      setReplyValues((prev) => ({
        ...prev,
        [id]: e.target.value,
      }));

      handleHeightChange(e);
    },
    [handleHeightChange],
  );

  /**
   * 답글 취소
   * @param {number} id
   * @returns {void}
   */
  const commentReplyCancelBtnOnClick = useCallback((id: number): void => {
    setReplyCommentId(null);

    setReplyValues((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  /**
   * 답글 생성
   * @param {React.MouseEvent<HTMLButtonElement>} e
   * @returns {Promise<void>}
   */
  const replyComment = useCallback(
    async (e: React.MouseEvent<HTMLButtonElement>): Promise<void> => {
      const id = Number(e.currentTarget.dataset.comment);
      const bundle = Number(e.currentTarget.dataset.bundle);
      const recipentEmail = e.currentTarget.dataset.email || "";
      const recipentAuth = e.currentTarget.dataset.auth || "";
      const value = replyValues[id]?.trim();

      if (!value || !user || isReplyLoading) return;

      setIsReplyLoading(true);

      try {
        const res = await createReply({
          font_id: font.code,
          font_name: font.name,
          font_family: font.font_family,
          user_id: user.id,
          user_name: user.name,
          user_email: user.email,
          user_auth: user.provider,
          user_image:
            user.protected && user.provider !== "credentials"
              ? user.public_img
              : user.image,
          user_privacy: user.protected,
          recipent_email: recipentEmail,
          recipent_auth: recipentAuth,
          comment_id: id,
          comment: value,
          bundle_id: bundle,
        });

        if (res.ok && res.comments) {
          setComments(res.comments);
          setReplyCommentId(null);

          setReplyValues((prev) => {
            const next = { ...prev };
            delete next[id];
            return next;
          });
        }
      } finally {
        setIsReplyLoading(false);
      }
    },
    [font, user, replyValues, isReplyLoading],
  );

  /**
   * 신고 가능 여부 판단
   * @param {IReport[]} reports
   * @returns {boolean}
   */
  const compareIdsFromReports = (reports: IReport[]) => {
    if (user?.id == null) return false;

    return reports.some(
      (report) => report.reported_user_id === Number(user.id),
    );
  };

  /**
   * 신고 후 댓글 업데이트
   * @param {ISearchFontDetailComments[]} nextComments
   * @returns {void}
   */
  const updateCommentsOnReport = useCallback(
    (nextComments: ISearchFontDetailComments[]): void => {
      setComments(nextComments);
    },
    [],
  );

  /**
   * 공유 영역 열기 / 닫기
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const handleShareExpand = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>): void => {
      setShareExpand(e.target.checked);
    },
    [],
  );

  /**
   * URL 복사
   * @returns {Promise<void>}
   */
  const copyUrl = useCallback(async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(url);
      setIsCopied(true);

      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }

      copyTimerRef.current = setTimeout(() => {
        setIsCopied(false);
      }, 1000);
    } catch (error) {
      console.error("URL 복사에 실패했습니다.", error);
    }
  }, [url]);

  /**
   * 카카오톡 공유
   * @returns {Promise<void>}
   */
  const shareKakao = useCallback(async (): Promise<void> => {
    const { Kakao } = window as IWindow;

    if (!Kakao.isInitialized()) {
      Kakao.init(process.env.NEXT_PUBLIC_KAKAO_JAVASCRIPT_KEY as string);
    }

    await Kakao.Share.sendDefault({
      objectType: "feed",
      content: {
        title: `${font.name} · 폰트 아카이브`,
        description: "상업용 무료 한글 폰트 저장소",
        imageUrl: `https://fonts-archive-meta-image.s3.ap-northeast-2.amazonaws.com/${font.font_family.replaceAll(
          " ",
          "",
        )}.png`,
        link: {
          mobileWebUrl: url,
          webUrl: url,
        },
      },
      social: {
        likeCount: likedNum,
        commentCount: comment.length,
      },
      buttons: [
        {
          title: "웹으로 이동",
          link: {
            mobileWebUrl: url,
            webUrl: url,
          },
        },
      ],
    });
  }, [font, url, likedNum, comment.length]);

  /**
   * 라인 공유
   * @returns {void}
   */
  const shareLine = useCallback((): void => {
    window.open(
      `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(
        url,
      )}`,
      "line",
      "menubar=no,toolbar=no,resizable=yes,scrollbars=yes,width=520,height=700",
    );
  }, [url]);

  /**
   * 페이스북 공유
   * @returns {void}
   */
  const shareFacebook = useCallback((): void => {
    window.open(
      `https://facebook.com/sharer.php?u=${encodeURIComponent(url)}`,
      "facebook",
      "menubar=no,toolbar=no,resizable=yes,scrollbars=yes,width=520,height=700",
    );
  }, [url]);

  /**
   * X 공유
   * @returns {void}
   */
  const shareTwitter = useCallback((): void => {
    const text = `${font.name} · 폰트 아카이브`;
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(
        text,
      )}&url=${encodeURIComponent(url)}`,
      "x",
      "menubar=no,toolbar=no,resizable=yes,scrollbars=yes,width=520,height=700",
    );
  }, [font.name, url]);

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  // 댓글 목록 동기화
  useEffect(() => {
    setComments(comment);
  }, [comment]);

  // 공유 영역 외부 클릭 감지
  useEffect(() => {
    if (!shareExpand) return;

    const handleClickOutside = (e: MouseEvent): void => {
      const target = e.target as Node;

      if (
        shareExpandBtn.current?.contains(target) ||
        shareExpandContent.current?.contains(target)
      ) {
        return;
      }

      setShareExpand(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [shareExpand]);

  // 클립보드 복사 타이머 정리
  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  return (
    <>
      <Script
        src="https://t1.kakaocdn.net/kakao_js_sdk/2.5.0/kakao.min.js"
        crossOrigin="anonymous"
      />

      {/* 댓글 삭제 모달 */}
      <DeleteCommentModal
        display={deleteModalDisplay}
        close={deleteCommentModalClose}
        font_id={font.code}
        comment_id={commentId}
        bundle_id={bundleId}
      />

      {/* 댓글 신고 모달 */}
      <ReportCommentModal
        display={reportModalDisplay}
        close={reportCommentModalClose}
        font_id={font.code}
        user={user}
        comment_id={commentId}
        comment_user_no={commentUserId}
        update={updateCommentsOnReport}
      />

      {/* 좋아요 및 공유 */}
      <div className="w-max mb-3 flex gap-2 text-theme-2 dark:text-theme-w">
        <label
          htmlFor={font.code.toString()}
          onMouseDown={(e) => onMouseDown(e, 0.9, true)}
          onMouseUp={onMouseUp}
          onMouseOut={onMouseOut}
          className="cursor-pointer"
        >
          {!likedInput ? (
            <div className="w-14 h-9 flex justify-center items-center rounded-lg bg-theme-f hover:bg-theme-e dark:bg-theme-d-3 hover:dark:bg-theme-d-4">
              <i className="text-sm bi bi-heart"></i>
              <div className="ml-1.5 text-[0.813rem] selection:bg-transparent">
                {likedNum}
              </div>
            </div>
          ) : (
            <div className="w-14 h-9 flex justify-center items-center rounded-lg bg-theme-h-r text-theme-w">
              <i className="text-sm bi bi-heart-fill"></i>
              <div className="ml-1.5 text-[0.813rem] selection:bg-transparent">
                {likedNum}
              </div>
            </div>
          )}
        </label>

        {/* 공유 */}
        <div className="relative">
          <input
            checked={shareExpand}
            onChange={handleShareExpand}
            type="checkbox"
            id="share-expand"
            className="peer hidden"
          />
          <label
            ref={shareExpandBtn}
            htmlFor="share-expand"
            onMouseDown={(e) => onMouseDown(e, 0.9, true)}
            onMouseUp={onMouseUp}
            onMouseOut={onMouseOut}
            className="w-max h-9 px-3 text-[0.813rem] flex justify-center items-center cursor-pointer rounded-lg selection:bg-transparent bg-theme-f hover:bg-theme-e peer-checked:bg-theme-e dark:bg-theme-d-3 hover:dark:bg-theme-d-4 peer-checked:dark:bg-theme-d-4"
          >
            <i className="text-sm mr-2 fa-solid fa-share-nodes"></i>
            공유
          </label>

          <AnimatePresence>
            {shareExpand && (
              <Motion
                ref={shareExpandContent}
                className="p-4 rounded-lg absolute left-0 -top-3 -translate-y-full bg-theme-f dark:bg-theme-d-3 drop-shadow-default dark:drop-shadow-dark"
              >
                {/* URL 복사 */}
                <div className="w-full mb-4 relative rounded-lg flex items-center overflow-hidden">
                  <input
                    type="text"
                    readOnly
                    value={url}
                    className="w-full h-12 px-3 pr-10 py-2 rounded-r-lg text-sm placeholder-theme-5 dark:placeholder-theme-d-c bg-theme-d/60 dark:bg-theme-d-6/60"
                  />
                  <button
                    type="button"
                    onClick={copyUrl}
                    className="w-8 h-8 absolute z-10 right-1 flex justify-center items-center cursor-pointer hover:text-theme-h-1 hover:dark:text-theme-f-8"
                    aria-label="URL 복사"
                  >
                    {isCopied ? (
                      <i className="text-sm text-theme-h-1 dark:text-theme-f-8 bi bi-check-lg"></i>
                    ) : (
                      <i className="text-sm bi bi-clipboard"></i>
                    )}
                  </button>
                </div>
                {/* SNS 공유 */}
                <div className="gap-3 flex justify-center items-center text-xs text-theme-5 dark:text-theme-d-c">
                  <button
                    type="button"
                    onClick={shareKakao}
                    onMouseDown={(e) => onMouseDown(e, 0.9, true)}
                    onMouseUp={onMouseUp}
                    onMouseOut={onMouseOut}
                    className="group flex flex-col justify-center items-center"
                  >
                    <div className="w-8 h-8 rounded-full flex justify-center items-center bg-theme-kakao">
                      <div className="w-6 h-6 relative">
                        <Image
                          src="/logo-kakaotalk.svg"
                          alt="카카오톡 로고"
                          fill
                          sizes="100%"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    </div>
                    <div className="w-12 mt-2.5 text-center group-hover:text-theme-2 group-hover:dark:text-theme-w">
                      카카오톡
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={shareLine}
                    onMouseDown={(e) => onMouseDown(e, 0.9, true)}
                    onMouseUp={onMouseUp}
                    onMouseOut={onMouseOut}
                    className="group flex flex-col justify-center items-center"
                  >
                    <div className="w-8 h-8 rounded-full flex justify-center items-center bg-theme-naver">
                      <div className="w-4.5 h-4.5 relative">
                        <Image
                          src="/logo-line.svg"
                          alt="라인 로고"
                          fill
                          sizes="100%"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    </div>
                    <div className="w-12 mt-2.5 text-center group-hover:text-theme-2 group-hover:dark:text-theme-w">
                      라인
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={shareFacebook}
                    onMouseDown={(e) => onMouseDown(e, 0.9, true)}
                    onMouseUp={onMouseUp}
                    onMouseOut={onMouseOut}
                    className="group flex flex-col justify-center items-center"
                  >
                    <div className="w-8 h-8 relative rounded-full flex justify-center items-center">
                      <Image
                        src="/logo-facebook.png"
                        alt="페이스북 로고"
                        fill
                        sizes="100%"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="w-12 mt-2.5 text-center group-hover:text-theme-2 group-hover:dark:text-theme-w">
                      페이스북
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={shareTwitter}
                    onMouseDown={(e) => onMouseDown(e, 0.9, true)}
                    onMouseUp={onMouseUp}
                    onMouseOut={onMouseOut}
                    className="group flex flex-col justify-center items-center"
                  >
                    <div className="w-8 h-8 rounded-full flex justify-center items-center bg-black">
                      <div className="w-4 h-4 relative">
                        <Image
                          src="/logo-x.svg"
                          alt="엑스(트위터) 로고"
                          fill
                          sizes="100%"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    </div>
                    <div className="w-12 mt-2.5 text-center group-hover:text-theme-2 group-hover:dark:text-theme-w">
                      엑스
                    </div>
                  </button>
                </div>
              </Motion>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="w-full h-px bg-theme-b dark:bg-theme-d-6 mb-5"></div>

      {/* 댓글 제목 */}
      <h2 className="font-medium mb-4">댓글 {comments.length}개</h2>

      {/* 댓글 작성 */}
      <div className="w-full mb-8 lg:mb-10">
        <div className="w-full flex">
          {!user ? (
            <div className="w-full flex items-center gap-4 text-theme-5 dark:text-theme-d-c">
              <i className="text-3xl lg:text-4xl text-theme-2 dark:text-theme-w bi bi-person-circle"></i>
              <div className="w-full text-sm">
                <div>로그인 후 댓글 이용 가능합니다.</div>
                <div className="w-full h-px mt-1.5 bg-theme-b dark:bg-theme-d-6"></div>
              </div>
            </div>
          ) : (
            <div className="w-full flex gap-4">
              <div className="w-8 h-8 lg:w-10 lg:h-10 shrink-0 relative rounded-full overflow-hidden">
                <Image
                  src={
                    user.protected && user.provider !== "credentials"
                      ? user.public_img
                      : user.image
                  }
                  alt="유저 프로필 사진"
                  fill
                  sizes="100%"
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
              </div>
              <div className="w-full flex flex-col mt-0.5 lg:mt-1.5">
                <div
                  className={`relative w-full flex items-center pb-1.5 border-b hover:border-theme-9 hover:dark:border-theme-d-9 ${
                    commentFocus
                      ? "border-theme-9 dark:border-theme-d-9"
                      : "border-theme-b dark:border-theme-d-6"
                  }`}
                >
                  <textarea
                    ref={commentRef}
                    value={commentValue}
                    onFocus={commentOnFocus}
                    onBlur={commentOnBlur}
                    onChange={commentOnChange}
                    placeholder="댓글 달기..."
                    className="w-full h-7 resize-none placeholder-theme-5 dark:placeholder-theme-d-c bg-transparent"
                  />
                </div>

                {commentFocus && (
                  <div className="flex gap-2 w-full mt-3 text-sm">
                    <button
                      type="button"
                      onMouseDown={newComment}
                      disabled={!commentBtn || isCommentLoading}
                      className={`${
                        commentBtn && !isCommentLoading
                          ? "comment-enabled text-theme-w dark:text-theme-f-1 bg-theme-h-1 hover:bg-theme-h-0 dark:bg-theme-f-8 hover:dark:bg-theme-f-9 cursor-pointer"
                          : "comment-disabled text-theme-9 dark:text-theme-d-9 bg-theme-f dark:bg-theme-d-3 cursor-default"
                      } w-14 h-8 rounded-lg`}
                    >
                      댓글
                    </button>
                    <button
                      type="button"
                      onMouseDown={commentCancelBtnOnMouseDown}
                      className="w-14 h-8 rounded-lg hover:bg-theme-f hover:dark:bg-theme-d-3"
                    >
                      취소
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 댓글 목록 */}
      <div className="w-full min-h-30 mb-36 lg:mb-40 lg:pl-10">
        {comments.length === 0 && (
          <div className="w-full mt-4 text-center text-theme-5 dark:text-theme-d-c">
            아직 댓글이 없습니다.
          </div>
        )}

        {comments.length > 0 && (
          <AnimatePresence>
            {comments.map((item: ISearchFontDetailComments) => {
              const id = item.comment_id;
              const isEditing = editingCommentId === id;
              const isReplying = replyCommentId === id;
              const editValue = editValues[id] ?? "";
              const replyValue = replyValues[id] ?? "";
              const editEnabled = editValue.trim().length > 0;
              const replyEnabled = replyValue.trim().length > 0;
              const isMyComment = user && item.user_id === user.id;
              const isDeleted =
                item.is_deleted_with_reply || item.is_deleted_by_reports;
              const isReported = user && compareIdsFromReports(item.reports);

              return (
                <Motion key={id} className="w-full">
                  <div className="flex items-start gap-4 mt-4">
                    {item.depth === 1 && (
                      <i className="rotate-180 mt-2.5 mx-3.5 fa-solid fa-reply"></i>
                    )}
                    <div className="w-8 h-8 lg:w-10 lg:h-10 shrink-0 relative rounded-full overflow-hidden">
                      <Image
                        src={item.user_image}
                        alt="유저 프로필 사진"
                        fill
                        sizes="100%"
                        referrerPolicy="no-referrer"
                        className="object-cover"
                      />
                    </div>
                    <div className="w-full">
                      {/* 사용자 정보 */}
                      <div className="flex gap-1 lg:gap-3 tlg:flex-col lg:items-center">
                        <div className="font-medium">
                          {item.user_auth !== "credentials" && item.user_privacy
                            ? commUtil.maskUserName(item.user_name, 1)
                            : item.user_name}
                        </div>
                        <div className="flex gap-3 items-center">
                          <div className="text-sm text-theme-5 dark:text-theme-d-c">
                            {dateUtil.setDate(
                              item.created_at,
                              "YYYY.MM.DD HH:mm",
                            )}
                          </div>
                          {user && !isDeleted && (
                            <>
                              {!isMyComment ? (
                                !isReported ? (
                                  <button
                                    id={`report-comment-${id}`}
                                    data-user={item.user_id}
                                    onClick={reportCommentModalOpen}
                                    className="flex gap-1 items-center hover:text-theme-h-1 hover:dark:text-theme-f-8"
                                  >
                                    {item.reports.toString()}
                                    <i className="text-xs fa-regular fa-bell"></i>
                                    신고
                                  </button>
                                ) : (
                                  <div className="text-sm text-theme-5 dark:text-theme-d-c">
                                    댓글이 신고되었습니다.
                                  </div>
                                )
                              ) : (
                                <div
                                  id={`comment-btn-wrap-${id}`}
                                  className={`${
                                    isEditing ? "hidden" : "flex"
                                  } gap-2 items-center`}
                                >
                                  <input
                                    type="checkbox"
                                    id={`comment-edit-${id}`}
                                    checked={isEditing}
                                    onChange={() =>
                                      toggleCommentEdit(id, item.comment)
                                    }
                                    className="hidden"
                                  />
                                  <label
                                    htmlFor={`comment-edit-${id}`}
                                    className="flex gap-1 items-center cursor-pointer hover:text-theme-h-1 hover:dark:text-theme-f-8"
                                  >
                                    <i className="text-[0.5rem] fa-solid fa-pen"></i>
                                    수정
                                  </label>
                                  <div className="w-px h-3 bg-theme-2 dark:bg-theme-w"></div>
                                  <button
                                    type="button"
                                    id={`delete-comment-${id}`}
                                    data-comment={id}
                                    data-bundle={item.bundle_id}
                                    onClick={deleteCommentModalOpen}
                                    className="flex gap-1 items-center hover:text-theme-h-1 hover:dark:text-theme-f-8"
                                  >
                                    <i className="text-[0.625rem] fa-regular fa-trash-can"></i>
                                    삭제
                                  </button>
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      </div>

                      {/* 댓글 내용 */}
                      <div
                        id={`comment-${id}`}
                        className={`${isEditing ? "hidden" : "block"} mt-2`}
                      >
                        {item.is_deleted_with_reply ? (
                          <div className="text-theme-5 dark:text-theme-d-c">
                            [삭제된 댓글입니다]
                          </div>
                        ) : item.is_deleted_by_reports ? (
                          <div className="text-theme-5 dark:text-theme-d-c">
                            [신고로 삭제된 댓글입니다]
                          </div>
                        ) : (
                          <pre className="whitespace-pre-wrap font-sans">
                            {item.comment}
                          </pre>
                        )}
                        <input
                          type="checkbox"
                          id={`comment-reply-${id}`}
                          checked={isReplying}
                          onChange={() => toggleReply(id)}
                          className="hidden peer"
                        />
                        <label
                          htmlFor={`comment-reply-${id}`}
                          className={`${
                            user ? "block" : "hidden"
                          } peer-checked:hidden mt-3 text-theme-h-1 dark:text-theme-f-8 hover:underline cursor-pointer`}
                        >
                          답글
                        </label>
                      </div>

                      {/* 댓글 수정 */}
                      {isEditing && (
                        <div id={`comment-editor-${id}`} className="mt-3">
                          <div className="w-full items-center px-4 pt-3 pb-1.5 rounded-lg bg-theme-f dark:bg-theme-d-3">
                            <textarea
                              id={`comment-edit-textarea-${id}`}
                              value={editValue}
                              onChange={(e) => commentEditOnChange(id, e)}
                              onInput={handleHeightChange}
                              onFocus={handleHeightChange}
                              placeholder="댓글 수정하기..."
                              className="w-full h-7 resize-none placeholder-theme-5 dark:placeholder-theme-d-c bg-transparent"
                            />
                          </div>
                          <div className="flex gap-2 text-sm mt-3">
                            <button
                              type="button"
                              onClick={() => editCommentAPIInit(id)}
                              id={`comment-edit-btn-${id}`}
                              disabled={!editEnabled || isEditLoading}
                              onMouseDown={(e) =>
                                onMouseDown(e, 0.9, editEnabled)
                              }
                              onMouseUp={onMouseUp}
                              onMouseOut={onMouseOut}
                              className={`${
                                editEnabled
                                  ? "edit-btn-enabled text-theme-w dark:text-theme-f-1 bg-theme-h-1 hover:bg-theme-h-0 dark:bg-theme-f-8 hover:dark:bg-theme-f-9 cursor-pointer"
                                  : "edit-btn-disabled text-theme-9 dark:text-theme-d-9 bg-theme-f dark:bg-theme-d-3 cursor-default"
                              } w-14 h-8 rounded-lg`}
                            >
                              수정
                            </button>
                            <button
                              type="button"
                              onClick={commentEditCancelBtnOnClick}
                              id={`comment-edit-cancel-${id}`}
                              onMouseDown={(e) => onMouseDown(e, 0.9, true)}
                              onMouseUp={onMouseUp}
                              onMouseOut={onMouseOut}
                              className="w-14 h-8 rounded-lg hover:bg-theme-f hover:dark:bg-theme-d-3"
                            >
                              취소
                            </button>
                          </div>
                        </div>
                      )}

                      {/* 답글 */}
                      {user && isReplying && (
                        <div
                          id={`comment-reply-content-${id}`}
                          className="mt-5"
                        >
                          <div className="w-full flex gap-4">
                            <div className="w-8 h-8 lg:w-10 lg:h-10 shrink-0 relative rounded-full overflow-hidden">
                              <Image
                                src={
                                  user.protected &&
                                  user.provider !== "credentials"
                                    ? user.public_img
                                    : user.image
                                }
                                alt="유저 프로필 사진"
                                fill
                                sizes="100%"
                                referrerPolicy="no-referrer"
                                className="object-cover"
                              />
                            </div>
                            <div className="w-full">
                              <div className="relative w-full flex items-center pb-1.5 border-b border-theme-b dark:border-theme-d-6">
                                <textarea
                                  autoFocus
                                  value={replyValue}
                                  onInput={handleHeightChange}
                                  onChange={(e) => commentReplyOnChange(id, e)}
                                  placeholder="답글 달기..."
                                  className="w-full h-7 resize-none mt-1.5 placeholder-theme-5 dark:placeholder-theme-d-c bg-transparent"
                                />
                              </div>
                              <div className="flex gap-2 text-sm mt-3">
                                <button
                                  type="button"
                                  onClick={replyComment}
                                  id={`comment-reply-btn-${id}`}
                                  data-comment={id}
                                  data-bundle={item.bundle_id}
                                  data-email={item.user_email}
                                  data-auth={item.user_auth}
                                  disabled={!replyEnabled || isReplyLoading}
                                  onMouseDown={(e) =>
                                    onMouseDown(e, 0.9, replyEnabled)
                                  }
                                  onMouseUp={onMouseUp}
                                  onMouseOut={onMouseOut}
                                  className={`${
                                    replyEnabled
                                      ? "text-theme-w dark:text-theme-f-1 bg-theme-h-1 hover:bg-theme-h-0 dark:bg-theme-f-8 hover:dark:bg-theme-f-9 cursor-pointer"
                                      : "bg-theme-f dark:bg-theme-d-3 text-theme-9 dark:text-theme-d-9 cursor-default"
                                  } w-14 h-8 rounded-lg`}
                                >
                                  답글
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    commentReplyCancelBtnOnClick(id)
                                  }
                                  id={`comment-reply-cancel-${id}`}
                                  onMouseDown={(e) => onMouseDown(e, 0.9, true)}
                                  onMouseUp={onMouseUp}
                                  onMouseOut={onMouseOut}
                                  className="w-14 h-8 rounded-lg hover:bg-theme-f hover:dark:bg-theme-d-3"
                                >
                                  취소
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="w-full h-px mt-5 tlg:mt-4 bg-theme-b dark:bg-theme-d-6"></div>
                </Motion>
              );
            })}
          </AnimatePresence>
        )}
      </div>

      {/* 앵커 포인트 */}
      <div id="comment-section"></div>
    </>
  );
}
