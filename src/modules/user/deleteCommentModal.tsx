"use client";

import { onMouseDown, onMouseOut, onMouseUp } from "@/libs/common";
import Button from "@/modules/button";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { deleteComment, deleteCommentByAdmin } from "../../functions/fnApiUser";

interface IProps {
  display: boolean;
  close: () => void;
  font_id: number;
  comment_id: number;
  bundle_id: number;
  admin?: boolean;
}

export default function DeleteCommentModal(props: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const {
    display,
    close,
    font_id,
    comment_id,
    bundle_id,
    admin = false,
  } = props;
  // router
  const router = useRouter();

  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  const thisModal = useRef<HTMLDivElement>(null);

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 댓글 삭제
   * @returns {Promise<void>}
   */
  const deleteCommentByUser = async (): Promise<void> => {
    if (admin) {
      try {
        const res = await deleteCommentByAdmin({
          font_id: font_id,
          comment_id: comment_id,
          bundle_id: bundle_id,
        });

        if (res.ok) router.refresh();
      } finally {
        close();
      }
    } else {
      try {
        const res = await deleteComment({
          font_id: font_id,
          comment_id: comment_id,
          bundle_id: bundle_id,
        });

        if (res.ok) router.refresh();
      } finally {
        close();
      }
    }
  };

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  useEffect(() => {
    /**
     * 모달 영역 외 클릭 이벤트 핸들러
     * @param {Event} e
     * @returns {void}
     */
    const handleClickOutside = (e: Event): void => {
      if (thisModal?.current && !thisModal.current.contains(e.target as Node)) {
        close();
      }
    };

    // ESC 키 입력 시 모달창 닫기
    const keys: any = [];
    const handleKeydown = (e: KeyboardEvent) => {
      keys[e.key] = true;
      if (display === true && keys["Escape"]) {
        close();
      }
      if (display === true && keys["Enter"]) {
        deleteCommentByUser();
      }
    };
    const handleKeyup = (e: KeyboardEvent) => {
      keys[e.key] = false;
    };

    document.addEventListener("mouseup", handleClickOutside);
    window.addEventListener("keydown", handleKeydown, false);
    window.addEventListener("keyup", handleKeyup, false);
    return () => {
      document.removeEventListener("mouseup", handleClickOutside);
      window.removeEventListener("keydown", handleKeydown);
      window.removeEventListener("keyup", handleKeyup);
    };
  }, []);
  // 팝업 활성화 여부 변경 감지
  useEffect(() => {
    const body = document.body;
    if (display) body.style.overflow = "hidden";
    else body.style.overflow = "auto";
  }, [display]);

  return (
    <>
      {display && (
        <div className="w-full h-full fixed left-0 top-0 z-40 pt-16 lg:pt-24 tlg:px-4 flex flex-col items-center backdrop-blur text-theme-2 dark:text-theme-w">
          <div
            ref={thisModal}
            className="w-full sm:w-96 p-6 relative rounded-lg animate-zoom-in drop-shadow-default dark:drop-shadow-dark bg-theme-e dark:bg-theme-d-3"
          >
            <div className="w-full flex flex-col">
              <div className="font-medium">댓글 삭제</div>
              <button
                onClick={close}
                onMouseDown={(e) => onMouseDown(e, 0.9, true)}
                onMouseUp={onMouseUp}
                onMouseOut={onMouseOut}
                className="w-8 h-8 absolute right-3 top-3 rounded-full text-theme-2 dark:text-theme-w hover:bg-theme-d hover:dark:bg-theme-d-6"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
              <div className="w-full mt-5 px-5 py-4 rounded-lg bg-theme-d dark:bg-theme-d-4">
                <h2 className="font-medium mb-2">댓글을 삭제하시겠습니까?</h2>
                <div className="w-full text-sm flex gap-1.5 items-center text-theme-5 dark:text-theme-d-c">
                  <div className="w-1 h-1 rounded-full bg-theme-5 dark:bg-theme-d-c"></div>
                  <div>삭제된 댓글은 복구되지 않습니다.</div>
                </div>
              </div>
              <div className="flex justify-between gap-2 mt-4">
                <div className="w-1/2">
                  <Button color="gray">
                    <button onClick={close} className="w-full h-full">
                      취소
                    </button>
                  </Button>
                </div>
                <div className="w-1/2">
                  <Button>
                    <button
                      onClick={deleteCommentByUser}
                      className="w-full h-full"
                    >
                      확인
                    </button>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
