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
import Image from "next/image";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";

interface IProps {
  font: IFont;
  user: ISessionUser;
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
  // 공유할 url
  const url =
    "https://fonts.taedonn.com/post/" + font.font_family.replaceAll(" ", "+");
  const urlEncoded =
    "https://fonts.taedonn.com/post/" + font.font_family.replaceAll(" ", "%2B");

  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  const commentRef = useRef<HTMLTextAreaElement>(null);
  const commentBtnRef = useRef<HTMLButtonElement>(null);
  const shareExpandBtn = useRef<HTMLLabelElement>(null);
  const shareExpandContent = useRef<HTMLDivElement>(null);

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [comments, setComments] = useState(comment);
  const [commentFocus, setCommentFocus] = useState<boolean>(false);
  const [commentBtn, setCommentBtn] = useState<boolean>(false);
  const [deleteModalDisplay, setDeleteModalDisplay] = useState<boolean>(false);
  const [reportModalDisplay, setReportModalDisplay] = useState<boolean>(false);
  const [commentId, setCommentId] = useState<number>(0);
  const [commentUserId, setCommentUserId] = useState<number>(0);
  const [bundleId, setBundleId] = useState<number>(0);
  const [shareExpand, setShareExpand] = useState<boolean>(false);

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * MUI TextArea 줄바꿈 시 높이 변경 이벤트 핸들러
   * @param {React.ChangeEvent<HTMLTextAreaElement> | React.InputEvent<HTMLTextAreaElement>} e
   * @returns {void}
   */
  const handleHeightChange = (
    e:
      | React.ChangeEvent<HTMLTextAreaElement>
      | React.InputEvent<HTMLTextAreaElement>,
  ): void => {
    e.currentTarget.style.height = "0px";
    e.currentTarget.style.height = e.currentTarget.scrollHeight + 4 + "px";
  };

  /**
   * 댓글 포커스 이벤트 핸들러
   * @param {React.ChangeEvent<HTMLTextAreaElement>} e
   * @returns {void}
   */
  const commentOnFocus = (e: React.ChangeEvent<HTMLTextAreaElement>): void => {
    setCommentFocus(true);
    if (e.target.value !== "") {
      setCommentBtn(true);
    } else {
      setCommentBtn(false);
    }
  };

  /**
   * 댓글 포커스 아웃 이벤트 핸들러
   * @returns {void}
   */
  const commentOnBlur = (): void => {
    setCommentFocus(false);
  };

  /**
   * 댓글 적었을 때 댓글 버튼 활성화 이벤트 핸들러
   * @param {React.ChangeEvent<HTMLTextAreaElement>} e
   * @returns {void}
   */
  const commentOnChange = (e: React.ChangeEvent<HTMLTextAreaElement>): void => {
    if (e.target.value !== "") {
      setCommentBtn(true);
    } else {
      setCommentBtn(false);
    }
  };

  /**
   * 댓글 취소 버튼 눌렀을 때 댓글 지우고 포커스 아웃 (click 이벤트는 적용이 안돼서 mousedown으로 대체)
   * @returns {void}
   */
  const commentCancelBtnOnMouseDown = (): void => {
    if (commentRef.current) {
      commentRef.current.blur();
      commentRef.current.value = "";
      handleHeightChangeOnClick();
    }
  };

  /**
   * 댓글 취소 버튼 눌렀을 때 TextArea 높이 변경
   * @returns {void}
   */
  const handleHeightChangeOnClick = (): void => {
    if (commentRef.current) {
      commentRef.current.style.height = "0";
      commentRef.current.style.height =
        commentRef.current.scrollHeight + 4 + "px";
    }
  };

  /**
   * 새 댓글 생성
   * @param {React.MouseEvent<HTMLButtonElement>} e
   * @returns {Promise<void>}
   */
  const newComment = async (
    e: React.MouseEvent<HTMLButtonElement>,
  ): Promise<void> => {
    if (
      commentRef.current &&
      e.currentTarget.classList.contains("comment-enabled")
    ) {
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
          comment: commentRef.current.value,
        });

        if (res.ok && res.comments) setComments(res.comments);
      } finally {
        commentCancelBtnOnMouseDown();
      }
    }
  };

  /**
   * 댓글 삭제 모달창 열기
   * @param {React.MouseEvent<HTMLButtonElement>} e
   * @returns {void}
   */
  const deleteCommentModalOpen = (
    e: React.MouseEvent<HTMLButtonElement>,
  ): void => {
    setDeleteModalDisplay(true);
    setCommentId(Number(e.currentTarget.dataset.comment));
    setBundleId(Number(e.currentTarget.dataset.bundle));
  };

  /**
   * 댓글 삭제 모달창 닫기
   * @returns {void}
   */
  const deleteCommentModalClose = (): void => {
    setDeleteModalDisplay(false);
  };

  /**
   * 댓글 수정하기 버튼 클릭(보임/숨김)
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const editComment = (e: React.ChangeEvent<HTMLInputElement>): void => {
    commentEditShowOnChange(e);
  };

  /**
   * 댓글 수정 포커스
   * @param {React.ChangeEvent<HTMLTextAreaElement>} e
   * @returns {void}
   */
  const commentEditOnFocus = (
    e: React.ChangeEvent<HTMLTextAreaElement>,
  ): void => {
    handleHeightChange(e);
  };

  /**
   * 댓글 수정 문구 변경
   * @param {React.ChangeEvent<HTMLTextAreaElement>} e
   * @returns {void}
   */
  const commentEditOnChange = (
    e: React.ChangeEvent<HTMLTextAreaElement>,
  ): void => {
    // 아이디 추출
    const id = commUtil.getIntFromStr(e.target.id);
    const button = document.getElementById(
      "comment-edit-btn-" + id,
    ) as HTMLButtonElement;

    // Textarea 높이 변경
    handleHeightChange(e);

    // 버튼 활성화/비활성화
    if (e.target.value === "") {
      button.classList.add("edit-btn-disabled");
      button.classList.remove("edit-btn-enabled");
    } else {
      button.classList.add("edit-btn-enabled");
      button.classList.remove("edit-btn-disabled");
    }
  };

  /**
   * 댓글 수정 취소 버튼 클릭
   * @param {React.MouseEvent<HTMLButtonElement, MouseEvent>} e
   * @returns {void}
   */
  const commentEditCancelBtnOnClick = (
    e: React.MouseEvent<HTMLButtonElement, MouseEvent>,
  ): void => {
    // 아이디 추출
    const id = commUtil.getIntFromStr(e.currentTarget.id);
    const edit = document.getElementById(
      "comment-edit-" + id,
    ) as HTMLInputElement;

    // 수정 체크 해제
    edit.checked = false;

    // 댓글 수정 보임/숨김
    commentEditShowOnClick(e);
  };

  /**
   * 댓글 수정 보임/숨김 변경 이벤트 핸들러
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const commentEditShowOnChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ): void => {
    // 아이디 추출
    const id = commUtil.getIntFromStr(e.target.id);
    const comment = document.getElementById("comment-" + id) as HTMLDivElement;
    const commentWrap = document.getElementById(
      "comment-btn-wrap-" + id,
    ) as HTMLDivElement;
    const editor = document.getElementById(
      "comment-editor-" + id,
    ) as HTMLDivElement;
    const editBtn = document.getElementById(
      "comment-edit-btn-" + id,
    ) as HTMLButtonElement;

    // 보임/숨김 처리
    if (e.target.checked) {
      comment.style.display = "none";
      commentWrap.style.visibility = "hidden";
      editor.style.display = "block";
      editor.getElementsByTagName("textarea")[0].value =
        comment.getElementsByTagName("pre")[0].innerHTML;
      editor.getElementsByTagName("textarea")[0].focus();
      editBtn.classList.add("edit-btn-enabled");
      editBtn.classList.remove("edit-btn-disabled");
    } else {
      comment.style.display = "block";
      commentWrap.style.visibility = "visible";
      editor.style.display = "none";
    }
  };

  /**
   * 댓글 수정 보임/숨김 클릭 이벤트 핸들러
   * @param {React.MouseEvent<HTMLButtonElement, MouseEvent>} e
   * @returns {void}
   */
  const commentEditShowOnClick = (
    e: React.MouseEvent<HTMLButtonElement, MouseEvent>,
  ): void => {
    // 아이디 추출
    const id = commUtil.getIntFromStr(e.currentTarget.id);
    const comment = document.getElementById("comment-" + id) as HTMLDivElement;
    const commentWrap = document.getElementById(
      "comment-btn-wrap-" + id,
    ) as HTMLDivElement;
    const editor = document.getElementById(
      "comment-editor-" + id,
    ) as HTMLDivElement;

    // 숨김 처리
    comment.style.display = "block";
    commentWrap.style.visibility = "visible";
    editor.style.display = "none";
  };

  /**
   * 댓글 수정
   * @returns {Promise<void>}
   */
  const editCommentAPIInit = async (
    e: React.MouseEvent<HTMLButtonElement, MouseEvent>,
  ): Promise<void> => {
    if (e.currentTarget.classList.contains("edit-btn-enabled")) {
      // 아이디 추출
      const id = commUtil.getIntFromStr(e.currentTarget.id);
      const textarea = document.getElementById(
        "comment-edit-textarea-" + id,
      ) as HTMLTextAreaElement;
      const input = document.getElementById(
        "comment-edit-" + id,
      ) as HTMLInputElement;

      try {
        const res = await updateComment({
          font_id: font.code,
          comment_id: id,
          comment: textarea.value,
        });

        if (res.ok && res.comments) setComments(res.comments);
      } finally {
        // 초기화
        commentEditShowOnClick(e);
        textarea.value = "";
        input.checked = false;
      }
    }
  };

  /**
   * 답글 보임/숨김 변경 이벤트 핸들러
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const commentReplyShowOnChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ): void => {
    // 아이디 추출
    const id = commUtil.getIntFromStr(e.target.id);
    const reply = document.getElementById(
      "comment-reply-content-" + id,
    ) as HTMLDivElement;
    const replyTextArea = document.getElementById(
      "comment-reply-textarea-" + id,
    ) as HTMLTextAreaElement;

    // 보임/숨김 처리
    if (e.target.checked) {
      reply.style.display = "block";
      replyTextArea.focus();
    } else {
      reply.style.display = "none";
    }
  };

  /**
   * 답글 숨김
   * @param {React.MouseEvent<HTMLButtonElement, MouseEvent>} e
   * @returns {void}
   */
  const commentReplyShowOnClick = (
    e: React.MouseEvent<HTMLButtonElement, MouseEvent>,
  ): void => {
    // 아이디 추출
    const id = commUtil.getIntFromStr(e.currentTarget.id);
    const reply = document.getElementById(
      "comment-reply-content-" + id,
    ) as HTMLDivElement;

    // 숨김 처리
    reply.style.display = "none";
  };

  /**
   * 답글 문구 변경 이벤트 핸들러
   * @param {React.ChangeEvent<HTMLTextAreaElement>} e
   * @returns {void}
   */
  const commentReplyOnChange = (
    e: React.ChangeEvent<HTMLTextAreaElement>,
  ): void => {
    // 아이디 추출
    const id = commUtil.getIntFromStr(e.target.id);
    const button = document.getElementById(
      "comment-reply-btn-" + id,
    ) as HTMLButtonElement;

    // Textarea 높이 변경
    handleHeightChange(e);

    // 버튼 활성화/비활성화
    if (button) {
      if (e.target.value === "") {
        button.classList.add("edit-btn-disabled");
        button.classList.remove("edit-btn-enabled");
      } else {
        button.classList.add("edit-btn-enabled");
        button.classList.remove("edit-btn-disabled");
      }
    }
  };

  /** 답글 취소 버튼 클릭 이벤트 핸들러 */
  const commentReplyCancelBtnOnClick = (
    e: React.MouseEvent<HTMLButtonElement, MouseEvent>,
  ) => {
    // 아이디 추출
    const id = commUtil.getIntFromStr(e.currentTarget.id);
    const replyBtn = document.getElementById(
      "comment-reply-" + id,
    ) as HTMLInputElement;
    const reply = document.getElementById(
      "comment-reply-textarea-" + id,
    ) as HTMLTextAreaElement;

    // 수정 체크 해제
    replyBtn.checked = false;

    // 답글 지우기
    reply.value = "";

    // 답글 숨김
    commentReplyShowOnClick(e);
  };

  /**
   * 답글 생성
   * @param {React.MouseEvent<HTMLButtonElement, MouseEvent>} e
   * @returns {Promise<void>}
   */
  const replyComment = async (
    e: React.MouseEvent<HTMLButtonElement, MouseEvent>,
  ): Promise<void> => {
    if (e.currentTarget.classList.contains("edit-btn-enabled")) {
      // 아이디 추출
      const id = commUtil.getIntFromStr(e.currentTarget.id);
      const recipentEmail = e.currentTarget.dataset.email;
      const recipentAuth = e.currentTarget.dataset.auth;
      const commentId = Number(e.currentTarget.dataset.comment);
      const bundle = Number(e.currentTarget.dataset.bundle);
      const textarea = document.getElementById(
        "comment-reply-textarea-" + id,
      ) as HTMLTextAreaElement;
      const input = document.getElementById(
        "comment-reply-" + id,
      ) as HTMLInputElement;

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
          recipent_email: recipentEmail || "",
          recipent_auth: recipentAuth || "",
          comment_id: commentId,
          comment: textarea.value,
          bundle_id: bundle,
        });

        if (res.ok && res.comments) setComments(res.comments);
      } finally {
        // 초기화
        commentReplyShowOnClick(e);
        textarea.value = "";
        input.checked = false;
      }
    }
  };

  /**
   * 댓글 신고 모달창 열기
   * @param {React.MouseEvent<HTMLButtonElement>} e
   * @returns {void}
   */
  const reportCommentModalOpen = (
    e: React.MouseEvent<HTMLButtonElement>,
  ): void => {
    setReportModalDisplay(true);
    setCommentId(commUtil.getIntFromStr(e.currentTarget.id));
    setCommentUserId(Number(e.currentTarget.dataset.user));
  };

  /**
   * 댓글 신고 모달창 닫기
   * @returns {void}
   */
  const reportCommentModalClose = (): void => {
    setReportModalDisplay(false);
  };

  /**
   * 신고 가능 여부 판단을 위한 ID 비교
   * @param {IReport[]} reports
   * @returns {boolean}
   */
  const compareIdsFromReports = (reports: IReport[]): boolean => {
    const isReported =
      reports.length === 0
        ? false
        : reports.some(
            (report: IReport) => report.reported_user_id === Number(user.id),
          );
    return isReported;
  };

  /**
   * 댓글 업데이트
   * @param {comments[]} comments
   * @returns {void}
   */
  const updateCommentsOnReport = (
    comments: ISearchFontDetailComments[],
  ): void => {
    setComments(comments);
  };

  /**
   * 공유 버튼 노출 이벤트 핸들러
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const handleShareExpand = (e: React.ChangeEvent<HTMLInputElement>): void => {
    if (e.target.checked) {
      setShareExpand(true);
    } else {
      setShareExpand(false);
    }
  };

  /**
   * URL 복사
   * @returns {void}
   */
  const copyUrl = (): void => {
    const input = document.getElementById("url") as HTMLInputElement;
    const copyBtn = document.getElementsByClassName(
      "url_copy_btn",
    )[0] as HTMLDivElement;
    const copyChkBtn = document.getElementsByClassName(
      "url_copy_chk_btn",
    )[0] as SVGSVGElement;

    window.navigator.clipboard.writeText(input.value);

    copyBtn.style.display = "none";
    copyChkBtn.style.display = "block";
    setTimeout(function () {
      copyBtn.style.display = "block";
      copyChkBtn.style.display = "none";
    }, 1000);
  };

  /**
   * 카카오톡 공유
   * @returns {Promise<void>}
   */
  const shareKakao = async (): Promise<void> => {
    const { Kakao } = window as IWindow;

    // 카카오 API 로드
    if (!Kakao.isInitialized())
      Kakao.init(process.env.NEXT_PUBLIC_KAKAO_JAVASCRIPT_KEY as string);

    // API 실행
    await Kakao.Share.sendDefault({
      objectType: "feed",
      content: {
        title: font.name + " · 폰트 아카이브",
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
  };

  /**
   * 라인 공유
   * @returns {void}
   */
  const shareLine = (): void => {
    window.open(
      `https://social-plugins.line.me/lineit/share?url=${decodeURI(
        urlEncoded,
      )}`,
      "line",
      "menubar=no,toolbar=no,resizable=yes,scrollbars=yes,width=520,height=700",
    );
  };

  /**
   * 페이스북 공유
   * @returns {void}
   */
  const shareFacebook = (): void => {
    window.open(
      `https://facebook.com/sharer.php?u=${url}`,
      "facebook",
      "menubar=no,toolbar=no,resizable=yes,scrollbars=yes,width=520,height=700",
    );
  };

  /**
   * 트위터 공유
   * @returns {void}
   */
  const shareTwitter = (): void => {
    const text = font.name + " · 폰트 아카이브";
    window.open(
      `https://twitter.com/intent/tweet?text=${text}&url=${decodeURI(
        urlEncoded,
      )}`,
      "x",
      "menubar=no,toolbar=no,resizable=yes,scrollbars=yes,width=520,height=700",
    );
  };

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  useEffect(() => {
    /**
     * 공유 영역 외 클릭 이벤트 핸들러
     * @param {Event} e
     * @returns {void}
     */
    const handleClickOutside = (e: Event): void => {
      const input = document.getElementById("share-expand") as HTMLInputElement;
      if (
        shareExpandBtn.current &&
        !shareExpandBtn.current.contains(e.target as Node) &&
        shareExpandContent.current &&
        !shareExpandContent.current.contains(e.target as Node)
      ) {
        setShareExpand(false);
        input.checked = false;
      }
    };
    document.addEventListener("mouseup", handleClickOutside);
    return () => document.removeEventListener("mouseup", handleClickOutside);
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

      <div className="w-max mb-3 flex gap-2 text-theme-2 dark:text-theme-w">
        <label
          htmlFor={font.code.toString()}
          onMouseDown={(e) => onMouseDown(e, 0.9, true)}
          onMouseUp={onMouseUp}
          onMouseOut={onMouseOut}
          className="cursor-pointer"
        >
          {!likedInput ? (
            <div className="w-14 h-8 flex justify-center items-center rounded-lg bg-theme-f hover:bg-theme-e dark:bg-theme-d-3 hover:dark:bg-theme-d-4">
              <i className="text-sm bi bi-heart"></i>
              <div className="ml-1.5 text-[0.813rem] selection:bg-transparent">
                {likedNum}
              </div>
            </div>
          ) : (
            <div className="w-14 h-8 flex justify-center items-center rounded-lg bg-theme-h-r text-theme-w">
              <i className="text-sm bi bi-heart-fill"></i>
              <div className="ml-1.5 text-[0.813rem] selection:bg-transparent">
                {likedNum}
              </div>
            </div>
          )}
        </label>
        <div className="relative">
          <input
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
            className="w-max h-8 px-3 text-[0.813rem] flex justify-center items-center cursor-pointer rounded-lg selection:bg-transparent bg-theme-f hover:bg-theme-e peer-checked:bg-theme-e dark:bg-theme-d-3 hover:dark:bg-theme-d-4 peer-checked:dark:bg-theme-d-4"
          >
            <i className="text-sm mr-2 fa-solid fa-share-nodes"></i>
            공유
          </label>
          {shareExpand && (
            <div
              ref={shareExpandContent}
              className="p-4 rounded-lg absolute left-0 -top-2 -translate-y-full bg-theme-f dark:bg-theme-d-3"
            >
              <div className="w-full mb-4 relative rounded-lg flex items-center overflow-hidden">
                <input
                  type="text"
                  id="url"
                  defaultValue={`https://fonts.taedonn.com/post/${font.font_family.replaceAll(
                    " ",
                    "+",
                  )}`}
                  className="w-full h-12 px-3 pr-10 py-2 rounded-r-lg text-sm placeholder-theme-5 dark:placeholder-theme-d-c bg-theme-d/60 dark:bg-theme-d-6/60"
                />
                <label
                  onClick={copyUrl}
                  htmlFor="url"
                  className="w-8 h-8 absolute z-10 right-1 flex justify-center items-center cursor-pointer hover:text-theme-h-1 hover:dark:text-theme-f-8"
                >
                  <i className="url_copy_btn text-sm bi bi-clipboard"></i>
                  <i className="url_copy_chk_btn text-sm hidden text-theme-h-1 dark:text-theme-f-8 bi bi-check-lg"></i>
                </label>
              </div>
              <div className="gap-3 flex justify-center items-center text-xs text-theme-5 dark:text-theme-d-c">
                <button
                  onClick={shareKakao}
                  id="share-kakao"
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
            </div>
          )}
        </div>
      </div>
      <div className="w-full h-px bg-theme-b dark:bg-theme-d-6 mb-5"></div>
      <h2 className="font-medium mb-4">
        댓글 {!comments ? 0 : comments.length}개
      </h2>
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
                    onChange={commentOnChange}
                    onInput={handleHeightChange}
                    onFocus={commentOnFocus}
                    onBlur={commentOnBlur}
                    placeholder="댓글 달기..."
                    className="w-full h-7 resize-none placeholder-theme-5 dark:placeholder-theme-d-c bg-transparent"
                  />
                </div>
                {commentFocus && (
                  <div className="flex gap-2 w-full mt-3 text-sm">
                    <button
                      ref={commentBtnRef}
                      onMouseDown={newComment}
                      className={`${
                        commentBtn
                          ? "comment-enabled text-theme-w dark:text-theme-f-1 bg-theme-h-1 hover:bg-theme-h-0 dark:bg-theme-f-8 hover:dark:bg-theme-f-9 cursor-pointer"
                          : "comment-disabled text-theme-9 dark:text-theme-d-9 bg-theme-f dark:bg-theme-d-3 cursor-default"
                      } w-14 h-8 rounded-lg`}
                    >
                      댓글
                    </button>
                    <button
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
      <div className="w-full min-h-30 mb-36 lg:mb-40 lg:pl-10">
        {!comments || comments.length === 0 ? (
          <div className="w-full mt-4 text-center text-theme-5 dark:text-theme-d-c">
            아직 댓글이 없습니다.
          </div>
        ) : (
          <>
            {comments.map((comment: ISearchFontDetailComments) => {
              return (
                <div
                  key={comment.comment_id}
                  id={`c${comment.comment_id}`}
                  className="w-full animate-fade-in-fontbox"
                >
                  <div className="flex items-start gap-4 mt-4">
                    {comment.depth === 1 && (
                      <i className="rotate-180 mt-2.5 mx-3.5 fa-solid fa-reply"></i>
                    )}
                    <div className="w-8 h-8 lg:w-10 lg:h-10 shrink-0 relative rounded-full overflow-hidden">
                      <Image
                        src={comment.user_image}
                        alt="유저 프로필 사진"
                        fill
                        sizes="100%"
                        referrerPolicy="no-referrer"
                        className="object-cover"
                      />
                    </div>
                    <div className="w-full">
                      <div className="flex gap-1 lg:gap-3 tlg:flex-col lg:items-center">
                        <div className="font-medium">
                          {comment.user_auth !== "credentials" &&
                          comment.user_privacy
                            ? commUtil.maskUserName(comment.user_name, 1)
                            : comment.user_name}
                        </div>
                        <div className="flex gap-3 items-center">
                          <div className="text-sm text-theme-5 dark:text-theme-d-c">
                            {dateUtil.setDate(
                              comment.created_at,
                              "YYYY.MM.DD HH:mm",
                            )}
                          </div>
                          {user ? (
                            comment.user_id !== user.id &&
                            !comment.is_deleted_with_reply &&
                            !comment.is_deleted_by_reports ? (
                              !compareIdsFromReports(comment.reports) ? (
                                <button
                                  id={`report-comment-${comment.comment_id}`}
                                  data-user={comment.user_id}
                                  onClick={reportCommentModalOpen}
                                  className="flex gap-1 items-center hover:text-theme-h-1 hover:dark:text-theme-f-8"
                                >
                                  {comment.reports.toString()}
                                  <i className="text-xs fa-regular fa-bell"></i>
                                  신고
                                </button>
                              ) : (
                                <div className="text-sm text-theme-5 dark:text-theme-d-c">
                                  댓글이 신고되었습니다.
                                </div>
                              )
                            ) : comment.user_id === user.id &&
                              !comment.is_deleted_with_reply &&
                              !comment.is_deleted_by_reports ? (
                              <div
                                id={`comment-btn-wrap-${comment.comment_id}`}
                                className="flex gap-2 items-center"
                              >
                                <input
                                  onChange={editComment}
                                  type="checkbox"
                                  id={`comment-edit-${comment.comment_id}`}
                                  className="hidden"
                                />
                                <label
                                  htmlFor={`comment-edit-${comment.comment_id}`}
                                  className="flex gap-1 items-center cursor-pointer hover:text-theme-h-1 hover:dark:text-theme-f-8"
                                >
                                  <i className="text-[0.5rem] fa-solid fa-pen"></i>
                                  수정
                                </label>
                                <div className="w-px h-3 bg-theme-2 dark:bg-theme-w"></div>
                                <button
                                  id={`delete-comment-${comment.comment_id}`}
                                  data-comment={comment.comment_id}
                                  data-bundle={comment.bundle_id}
                                  onClick={deleteCommentModalOpen}
                                  className="flex gap-1 items-center hover:text-theme-h-1 hover:dark:text-theme-f-8"
                                >
                                  <i className="text-[0.625rem] fa-regular fa-trash-can"></i>
                                  삭제
                                </button>
                              </div>
                            ) : (
                              <></>
                            )
                          ) : (
                            <></>
                          )}
                        </div>
                      </div>
                      <div
                        id={`comment-${comment.comment_id}`}
                        className="mt-2"
                      >
                        {comment.is_deleted_with_reply ? (
                          <div className="text-theme-5 dark:text-theme-d-c">
                            [삭제된 댓글입니다]
                          </div>
                        ) : comment.is_deleted_by_reports ? (
                          <div className="text-theme-5 dark:text-theme-d-c">
                            [신고로 삭제된 댓글입니다]
                          </div>
                        ) : (
                          <pre className="whitespace-pre-wrap font-sans">
                            {comment.comment}
                          </pre>
                        )}
                        <input
                          onChange={commentReplyShowOnChange}
                          id={`comment-reply-${comment.comment_id}`}
                          type="checkbox"
                          className="hidden peer"
                        />
                        <label
                          htmlFor={`comment-reply-${comment.comment_id}`}
                          className={`${
                            user ? "block" : "hidden"
                          } peer-checked:hidden mt-3 text-theme-h-1 dark:text-theme-f-8 hover:underline cursor-pointer`}
                        >
                          답글
                        </label>
                      </div>
                      {/* 댓글 수정 */}
                      <div
                        id={`comment-editor-${comment.comment_id}`}
                        className="hidden mt-3"
                      >
                        <div className="w-full items-center px-4 pt-3 pb-1.5 rounded-lg bg-theme-f dark:bg-theme-d-3">
                          <textarea
                            id={`comment-edit-textarea-${comment.comment_id}`}
                            onChange={commentEditOnChange}
                            onInput={handleHeightChange}
                            onFocus={commentEditOnFocus}
                            placeholder="댓글 수정하기..."
                            defaultValue={comment.comment}
                            className="w-full h-7 resize-none placeholder-theme-5 dark:placeholder-theme-d-c bg-transparent"
                          />
                        </div>
                        <div className="flex gap-2 text-sm mt-3">
                          <button
                            onClick={editCommentAPIInit}
                            id={`comment-edit-btn-${comment.comment_id}`}
                            onMouseDown={(e) =>
                              onMouseDown(
                                e,
                                0.9,
                                e.currentTarget.classList.contains(
                                  "edit-btn-enabled",
                                )
                                  ? true
                                  : false,
                              )
                            }
                            onMouseUp={onMouseUp}
                            onMouseOut={onMouseOut}
                            className="w-14 h-8 rounded-lg"
                          >
                            수정
                          </button>
                          <button
                            onClick={commentEditCancelBtnOnClick}
                            id={`comment-edit-cancel-${comment.comment_id}`}
                            onMouseDown={(e) => onMouseDown(e, 0.9, true)}
                            onMouseUp={onMouseUp}
                            onMouseOut={onMouseOut}
                            className="w-14 h-8 rounded-lg hover:bg-theme-f hover:dark:bg-theme-d-3"
                          >
                            취소
                          </button>
                        </div>
                      </div>
                      {/* 답글 */}
                      {user ? (
                        <div
                          id={`comment-reply-content-${comment.comment_id}`}
                          className="hidden mt-5"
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
                                  onInput={handleHeightChange}
                                  onChange={commentReplyOnChange}
                                  onFocus={commentReplyOnChange}
                                  id={`comment-reply-textarea-${comment.comment_id}`}
                                  placeholder="답글 달기..."
                                  className="w-full h-7 resize-none mt-1.5 placeholder-theme-5 dark:placeholder-theme-d-c bg-transparent"
                                />
                              </div>
                              <div className="flex gap-2 text-sm mt-3">
                                <button
                                  onClick={replyComment}
                                  id={`comment-reply-btn-${comment.comment_id}`}
                                  data-comment={comment.comment_id}
                                  data-bundle={comment.bundle_id}
                                  data-email={comment.user_email}
                                  data-auth={comment.user_auth}
                                  onMouseDown={(e) =>
                                    onMouseDown(
                                      e,
                                      0.9,
                                      e.currentTarget.classList.contains(
                                        "edit-btn-enabled",
                                      )
                                        ? true
                                        : false,
                                    )
                                  }
                                  onMouseUp={onMouseUp}
                                  onMouseOut={onMouseOut}
                                  className="edit-btn-disabled w-14 h-8 rounded-lg bg-theme-f dark:bg-theme-d-3 text-theme-9 dark:text-theme-d-9 cursor-default"
                                >
                                  답글
                                </button>
                                <button
                                  onClick={commentReplyCancelBtnOnClick}
                                  id={`comment-reply-cancel-${comment.comment_id}`}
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
                      ) : (
                        <></>
                      )}
                    </div>
                  </div>
                  <div className="w-full h-px mt-5 tlg:mt-4 bg-theme-b dark:bg-theme-d-6"></div>
                </div>
              );
            })}
          </>
        )}
      </div>

      {/* 앵커 포인트 */}
      <div id="comment-section"></div>
    </>
  );
}
