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
import { useEffect, useRef, useState, useTransition } from "react";
import Motion from "../motion";

/**
 * =====================================================================
 *  공통 유틸 선언부
 * =====================================================================
 */
const POPUP_FEATURES =
  "menubar=no,toolbar=no,resizable=yes,scrollbars=yes,width=520,height=700";

/**
 * TextArea 높이 자동 조절
 */
const resizeTextarea = (textarea: HTMLTextAreaElement): void => {
  textarea.style.height = "0px";
  textarea.style.height = `${textarea.scrollHeight + 4}px`;
};

/**
 * 유저 프로필 이미지 (공개 프로필 설정 반영)
 */
const getProfileImage = (user: ISessionUser): string => {
  return user.protected && user.provider !== "credentials"
    ? user.public_img
    : user.image;
};

/**
 * 댓글/답글 생성 시 공통으로 전달하는 작성자 정보
 */
const getAuthorPayload = (font: IFont, user: ISessionUser) => ({
  font_id: font.code,
  font_name: font.name,
  font_family: font.font_family,
  user_id: user.id,
  user_name: user.name,
  user_email: user.email,
  user_auth: user.provider,
  user_image: getProfileImage(user),
  user_privacy: user.protected,
});

/**
 * 공유 메뉴 컴포넌트
 */
interface IShareMenuProps {
  font: IFont;
  likedNum: number;
  commentCount: number;
}

function ShareMenu({ font, likedNum, commentCount }: IShareMenuProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const url = `https://fonts.taedonn.com/post/${font.font_family.replaceAll(
    " ",
    "+",
  )}`;

  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  const containerRef = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [expand, setExpand] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * URL 복사
   */
  const copyUrl = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(url);
      setIsCopied(true);

      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setIsCopied(false), 1000);
    } catch {}
  };

  /**
   * 카카오 공유하기
   */
  const shareKakao = async (): Promise<void> => {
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
        link: { mobileWebUrl: url, webUrl: url },
      },
      social: { likeCount: likedNum, commentCount },
      buttons: [
        {
          title: "웹으로 이동",
          link: { mobileWebUrl: url, webUrl: url },
        },
      ],
    });
  };

  /**
   * 라인 공유하기
   */
  const shareLine = (): void => {
    window.open(
      `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(url)}`,
      "line",
      POPUP_FEATURES,
    );
  };

  /**
   * 페이스북 공유하기
   */
  const shareFacebook = (): void => {
    window.open(
      `https://facebook.com/sharer.php?u=${encodeURIComponent(url)}`,
      "facebook",
      POPUP_FEATURES,
    );
  };

  /**
   * 트위터 공유하기
   */
  const shareTwitter = (): void => {
    const text = `${font.name} · 폰트 아카이브`;
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(
        text,
      )}&url=${encodeURIComponent(url)}`,
      "x",
      POPUP_FEATURES,
    );
  };

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  // 공유 영역 외부 클릭 감지
  useEffect(() => {
    if (!expand) return;

    const handleClickOutside = (e: MouseEvent): void => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setExpand(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [expand]);

  // 클립보드 복사 타이머 정리
  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-expanded={expand}
        onClick={() => setExpand((prev) => !prev)}
        onMouseDown={(e) => onMouseDown(e, 0.9, true)}
        onMouseUp={onMouseUp}
        onMouseOut={onMouseOut}
        className={`${
          expand
            ? "bg-theme-e dark:bg-theme-d-4"
            : "bg-theme-f dark:bg-theme-d-3"
        } w-max h-9 px-3 text-[0.813rem] flex justify-center items-center cursor-pointer rounded-lg selection:bg-transparent hover:bg-theme-e hover:dark:bg-theme-d-4`}
      >
        <i className="text-sm mr-2 fa-solid fa-share-nodes"></i>
        공유
      </button>

      <AnimatePresence>
        {expand && (
          <Motion className="p-4 rounded-lg absolute left-0 -top-3 -translate-y-full bg-theme-f dark:bg-theme-d-3 drop-shadow-default dark:drop-shadow-dark">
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
  );
}

/**
 * 댓글 작성 폼 컴포넌트
 */
interface ICommentFormProps {
  font: IFont;
  user?: ISessionUser;
  onCreated: (comments: ISearchFontDetailComments[]) => void;
}

function CommentForm({ font, user, onCreated }: ICommentFormProps) {
  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);
  const [isPending, startTransition] = useTransition();
  const canSubmit = value.trim().length > 0;

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 입력 초기화 + 높이 복원
   */
  const reset = (): void => {
    setValue("");
    textareaRef.current?.blur();

    if (textareaRef.current) {
      textareaRef.current.style.height = "";
    }
  };

  /**
   * 댓글 작성 폼 제출
   */
  const submit = (): void => {
    if (!canSubmit || !user || isPending) return;

    startTransition(async () => {
      const res = await createComment({
        ...getAuthorPayload(font, user),
        comment: value.trim(),
      });

      if (res.ok && res.comments) {
        onCreated(res.comments);
        reset();
      }
    });
  };

  return (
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
                src={getProfileImage(user)}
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
                  focused
                    ? "border-theme-9 dark:border-theme-d-9"
                    : "border-theme-b dark:border-theme-d-6"
                }`}
              >
                <textarea
                  ref={textareaRef}
                  value={value}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  onChange={(e) => {
                    setValue(e.target.value);
                    resizeTextarea(e.currentTarget);
                  }}
                  placeholder="댓글 달기..."
                  className="w-full h-7 resize-none placeholder-theme-5 dark:placeholder-theme-d-c bg-transparent"
                />
              </div>

              {focused && (
                <div className="flex gap-2 w-full mt-3 text-sm">
                  {/* blur 로 버튼이 사라지기 전에 실행되도록 onMouseDown 사용 */}
                  <button
                    type="button"
                    onMouseDown={submit}
                    disabled={!canSubmit || isPending}
                    className={`${
                      canSubmit && !isPending
                        ? "comment-enabled text-theme-w dark:text-theme-f-1 bg-theme-h-1 hover:bg-theme-h-0 dark:bg-theme-f-8 hover:dark:bg-theme-f-9 cursor-pointer"
                        : "comment-disabled text-theme-9 dark:text-theme-d-9 bg-theme-f dark:bg-theme-d-3 cursor-default"
                    } w-14 h-8 rounded-lg`}
                  >
                    댓글
                  </button>
                  <button
                    type="button"
                    onMouseDown={reset}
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
  );
}

/**
 * 댓글 수정 폼 컴포넌트
 */
interface IEditFormProps {
  fontCode: IFont["code"];
  commentId: number;
  initialValue: string;
  onSaved: (comments: ISearchFontDetailComments[]) => void;
  onCancel: () => void;
}

function EditForm({
  fontCode,
  commentId,
  initialValue,
  onSaved,
  onCancel,
}: IEditFormProps) {
  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [value, setValue] = useState(initialValue);
  const [isPending, startTransition] = useTransition();
  const enabled = value.trim().length > 0;

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 댓글 수정 폼 제출
   */
  const save = (): void => {
    const trimmed = value.trim();

    if (!trimmed || isPending) return;

    startTransition(async () => {
      const res = await updateComment({
        font_id: fontCode,
        comment_id: commentId,
        comment: trimmed,
      });

      if (res.ok && res.comments) onSaved(res.comments);
    });
  };

  return (
    <div id={`comment-editor-${commentId}`} className="mt-3">
      <div className="w-full items-center px-4 pt-3 pb-1.5 rounded-lg bg-theme-f dark:bg-theme-d-3">
        <textarea
          id={`comment-edit-textarea-${commentId}`}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            resizeTextarea(e.currentTarget);
          }}
          onInput={(e) => resizeTextarea(e.currentTarget)}
          onFocus={(e) => resizeTextarea(e.currentTarget)}
          placeholder="댓글 수정하기..."
          className="w-full h-7 resize-none placeholder-theme-5 dark:placeholder-theme-d-c bg-transparent"
        />
      </div>
      <div className="flex gap-2 text-sm mt-3">
        <button
          type="button"
          onClick={save}
          id={`comment-edit-btn-${commentId}`}
          disabled={!enabled || isPending}
          onMouseDown={(e) => onMouseDown(e, 0.9, enabled)}
          onMouseUp={onMouseUp}
          onMouseOut={onMouseOut}
          className={`${
            enabled
              ? "edit-btn-enabled text-theme-w dark:text-theme-f-1 bg-theme-h-1 hover:bg-theme-h-0 dark:bg-theme-f-8 hover:dark:bg-theme-f-9 cursor-pointer"
              : "edit-btn-disabled text-theme-9 dark:text-theme-d-9 bg-theme-f dark:bg-theme-d-3 cursor-default"
          } w-14 h-8 rounded-lg`}
        >
          수정
        </button>
        <button
          type="button"
          onClick={onCancel}
          id={`comment-edit-cancel-${commentId}`}
          onMouseDown={(e) => onMouseDown(e, 0.9, true)}
          onMouseUp={onMouseUp}
          onMouseOut={onMouseOut}
          className="w-14 h-8 rounded-lg hover:bg-theme-f hover:dark:bg-theme-d-3"
        >
          취소
        </button>
      </div>
    </div>
  );
}

/**
 * 답글 작성 폼 컴포넌트
 */
interface IReplyFormProps {
  font: IFont;
  user: ISessionUser;
  target: ISearchFontDetailComments;
  onSaved: (comments: ISearchFontDetailComments[]) => void;
  onCancel: () => void;
}

function ReplyForm({ font, user, target, onSaved, onCancel }: IReplyFormProps) {
  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [value, setValue] = useState("");
  const [isPending, startTransition] = useTransition();
  const enabled = value.trim().length > 0;

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 답글 작성 폼 제출
   */
  const reply = (): void => {
    const trimmed = value.trim();

    if (!trimmed || isPending) return;

    startTransition(async () => {
      const res = await createReply({
        ...getAuthorPayload(font, user),
        recipent_email: target.user_email || "",
        recipent_auth: target.user_auth || "",
        comment_id: target.comment_id,
        comment: trimmed,
        bundle_id: target.bundle_id,
      });

      if (res.ok && res.comments) onSaved(res.comments);
    });
  };

  return (
    <div id={`comment-reply-content-${target.comment_id}`} className="mt-5">
      <div className="w-full flex gap-4">
        <div className="w-8 h-8 lg:w-10 lg:h-10 shrink-0 relative rounded-full overflow-hidden">
          <Image
            src={getProfileImage(user)}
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
              value={value}
              onInput={(e) => resizeTextarea(e.currentTarget)}
              onChange={(e) => setValue(e.target.value)}
              placeholder="답글 달기..."
              className="w-full h-7 resize-none mt-1.5 placeholder-theme-5 dark:placeholder-theme-d-c bg-transparent"
            />
          </div>
          <div className="flex gap-2 text-sm mt-3">
            <button
              type="button"
              onClick={reply}
              id={`comment-reply-btn-${target.comment_id}`}
              disabled={!enabled || isPending}
              onMouseDown={(e) => onMouseDown(e, 0.9, enabled)}
              onMouseUp={onMouseUp}
              onMouseOut={onMouseOut}
              className={`${
                enabled
                  ? "text-theme-w dark:text-theme-f-1 bg-theme-h-1 hover:bg-theme-h-0 dark:bg-theme-f-8 hover:dark:bg-theme-f-9 cursor-pointer"
                  : "bg-theme-f dark:bg-theme-d-3 text-theme-9 dark:text-theme-d-9 cursor-default"
              } w-14 h-8 rounded-lg`}
            >
              답글
            </button>
            <button
              type="button"
              onClick={onCancel}
              id={`comment-reply-cancel-${target.comment_id}`}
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
  );
}

/**
 * 댓글 항목 컴포넌트
 */
interface ICommentItemProps {
  font: IFont;
  user?: ISessionUser;
  item: ISearchFontDetailComments;
  isEditing: boolean;
  isReplying: boolean;
  onEditOpen: () => void;
  onEditClose: () => void;
  onEdited: (comments: ISearchFontDetailComments[]) => void;
  onReplyOpen: () => void;
  onReplyClose: () => void;
  onReplied: (comments: ISearchFontDetailComments[]) => void;
  onDelete: (commentId: number, bundleId: number) => void;
  onReport: (commentId: number, userId: number) => void;
}

function CommentItem({
  font,
  user,
  item,
  isEditing,
  isReplying,
  onEditOpen,
  onEditClose,
  onEdited,
  onReplyOpen,
  onReplyClose,
  onReplied,
  onDelete,
  onReport,
}: ICommentItemProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const id = item.comment_id;
  const isMine = user != null && item.user_id === user.id;
  const isDeleted = item.is_deleted_with_reply || item.is_deleted_by_reports;
  const isReported =
    user?.id != null &&
    item.reports.some((report) => report.reported_user_id === Number(user.id));
  const canInteract = user != null && !isDeleted;

  return (
    <>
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
                {dateUtil.setDate(item.created_at, "YYYY.MM.DD HH:mm")}
              </div>

              {/* 신고 */}
              {canInteract && !isMine && !isReported && (
                <button
                  type="button"
                  id={`report-comment-${id}`}
                  onClick={() => onReport(id, Number(item.user_id))}
                  className="flex gap-1 items-center hover:text-theme-h-1 hover:dark:text-theme-f-8"
                >
                  {item.reports.toString()}
                  <i className="text-xs fa-regular fa-bell"></i>
                  신고
                </button>
              )}
              {canInteract && !isMine && isReported && (
                <div className="text-sm text-theme-5 dark:text-theme-d-c">
                  댓글이 신고되었습니다.
                </div>
              )}

              {/* 수정 / 삭제 */}
              {canInteract && isMine && !isEditing && (
                <div
                  id={`comment-btn-wrap-${id}`}
                  className="flex gap-2 items-center"
                >
                  <button
                    type="button"
                    onClick={onEditOpen}
                    className="flex gap-1 items-center cursor-pointer hover:text-theme-h-1 hover:dark:text-theme-f-8"
                  >
                    <i className="text-[0.5rem] fa-solid fa-pen"></i>
                    수정
                  </button>
                  <div className="w-px h-3 bg-theme-2 dark:bg-theme-w"></div>
                  <button
                    type="button"
                    id={`delete-comment-${id}`}
                    onClick={() => onDelete(id, item.bundle_id)}
                    className="flex gap-1 items-center hover:text-theme-h-1 hover:dark:text-theme-f-8"
                  >
                    <i className="text-[0.625rem] fa-regular fa-trash-can"></i>
                    삭제
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* 댓글 내용 */}
          {!isEditing && (
            <div id={`comment-${id}`} className="mt-2">
              {item.is_deleted_with_reply && (
                <div className="text-theme-5 dark:text-theme-d-c">
                  [삭제된 댓글입니다]
                </div>
              )}
              {!item.is_deleted_with_reply && item.is_deleted_by_reports && (
                <div className="text-theme-5 dark:text-theme-d-c">
                  [신고로 삭제된 댓글입니다]
                </div>
              )}
              {!isDeleted && (
                <pre className="whitespace-pre-wrap font-sans">
                  {item.comment}
                </pre>
              )}

              {user && !isReplying && (
                <button
                  type="button"
                  onClick={onReplyOpen}
                  className="block mt-3 text-theme-h-1 dark:text-theme-f-8 hover:underline cursor-pointer"
                >
                  답글
                </button>
              )}
            </div>
          )}

          {/* 댓글 수정 */}
          {isEditing && (
            <EditForm
              fontCode={font.code}
              commentId={id}
              initialValue={item.comment}
              onSaved={onEdited}
              onCancel={onEditClose}
            />
          )}

          {/* 답글 */}
          {user && isReplying && (
            <ReplyForm
              font={font}
              user={user}
              target={item}
              onSaved={onReplied}
              onCancel={onReplyClose}
            />
          )}
        </div>
      </div>
      <div className="w-full h-px mt-5 tlg:mt-4 bg-theme-b dark:bg-theme-d-6"></div>
    </>
  );
}

/**
 * 메인 컴포넌트
 */
interface IProps {
  font: IFont;
  user?: ISessionUser;
  comment: ISearchFontDetailComments[];
  likedInput: boolean;
  likedNum: number;
}

export default function Comments({
  font,
  user,
  comment,
  likedInput,
  likedNum,
}: IProps) {
  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [comments, setComments] = useState(comment);
  const [prevComment, setPrevComment] = useState(comment);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [replyingId, setReplyingId] = useState<number | null>(null);
  const [deleteModal, setDeleteModal] = useState({
    display: false,
    commentId: 0,
    bundleId: 0,
  });
  const [reportModal, setReportModal] = useState({
    display: false,
    commentId: 0,
    userId: 0,
  });

  // props 로 받은 댓글 목록 동기화 (렌더 중 파생 상태 갱신, useEffect 불필요)
  if (comment !== prevComment) {
    setPrevComment(comment);
    setComments(comment);
  }

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  const handleEdited = (next: ISearchFontDetailComments[]): void => {
    setComments(next);
    setEditingId(null);
  };

  const handleReplied = (next: ISearchFontDetailComments[]): void => {
    setComments(next);
    setReplyingId(null);
  };

  return (
    <>
      <Script
        src="https://t1.kakaocdn.net/kakao_js_sdk/2.5.0/kakao.min.js"
        crossOrigin="anonymous"
      />

      {/* 댓글 삭제 모달 */}
      <DeleteCommentModal
        display={deleteModal.display}
        close={() => setDeleteModal((prev) => ({ ...prev, display: false }))}
        font_id={font.code}
        comment_id={deleteModal.commentId}
        bundle_id={deleteModal.bundleId}
      />

      {/* 댓글 신고 모달 */}
      <ReportCommentModal
        display={reportModal.display}
        close={() => setReportModal((prev) => ({ ...prev, display: false }))}
        font_id={font.code}
        user={user}
        comment_id={reportModal.commentId}
        comment_user_no={reportModal.userId}
        update={setComments}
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

        <ShareMenu
          font={font}
          likedNum={likedNum}
          commentCount={comments.length}
        />
      </div>

      <div className="w-full h-px bg-theme-b dark:bg-theme-d-6 mb-5"></div>

      {/* 댓글 제목 */}
      <h2 className="font-medium mb-4">댓글 {comments.length}개</h2>

      {/* 댓글 작성 */}
      <CommentForm font={font} user={user} onCreated={setComments} />

      {/* 댓글 목록 */}
      <div className="w-full min-h-30 mb-36 lg:mb-40 lg:pl-10">
        {comments.length === 0 && (
          <div className="w-full mt-4 text-center text-theme-5 dark:text-theme-d-c">
            아직 댓글이 없습니다.
          </div>
        )}

        {comments.length > 0 && (
          <AnimatePresence>
            {comments.map((item) => (
              <Motion key={item.comment_id} className="w-full">
                <CommentItem
                  font={font}
                  user={user}
                  item={item}
                  isEditing={editingId === item.comment_id}
                  isReplying={replyingId === item.comment_id}
                  onEditOpen={() => setEditingId(item.comment_id)}
                  onEditClose={() => setEditingId(null)}
                  onEdited={handleEdited}
                  onReplyOpen={() => setReplyingId(item.comment_id)}
                  onReplyClose={() => setReplyingId(null)}
                  onReplied={handleReplied}
                  onDelete={(commentId, bundleId) =>
                    setDeleteModal({ display: true, commentId, bundleId })
                  }
                  onReport={(commentId, userId) =>
                    setReportModal({ display: true, commentId, userId })
                  }
                />
              </Motion>
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* 앵커 포인트 */}
      <div id="comment-section"></div>
    </>
  );
}
