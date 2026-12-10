"use client";

import { onMouseDown, onMouseOut, onMouseUp } from "@/libs/common";
import Button from "@/modules/button";
import { AnimatePresence } from "motion/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";
import { deleteComment, deleteCommentByAdmin } from "../../functions/fnApiUser";
import Motion from "../motion";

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
  const deleteCommentByUser = useCallback(async (): Promise<void> => {
    try {
      const params = {
        font_id,
        comment_id,
        bundle_id,
      };

      const res = admin
        ? await deleteCommentByAdmin(params)
        : await deleteComment(params);

      if (res.ok) {
        router.refresh();
      }
    } finally {
      close();
    }
  }, [admin, font_id, comment_id, bundle_id, router, close]);

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  useEffect(() => {
    if (!display) return;

    /**
     * 모달 영역 외 클릭 이벤트 핸들러
     */
    const handleClickOutside = (e: MouseEvent): void => {
      if (thisModal.current && !thisModal.current.contains(e.target as Node)) {
        close();
      }
    };

    /**
     * 키보드 이벤트 핸들러
     */
    const handleKeydown = (e: KeyboardEvent): void => {
      if (e.isComposing || e.repeat) return;

      if (e.key === "Escape") {
        close();
      }

      if (e.key === "Enter") {
        e.preventDefault();
        void deleteCommentByUser();
      }
    };

    document.addEventListener("mouseup", handleClickOutside);
    window.addEventListener("keydown", handleKeydown);

    return () => {
      document.removeEventListener("mouseup", handleClickOutside);
      window.removeEventListener("keydown", handleKeydown);
    };
  }, [display, close, deleteCommentByUser]);

  // 팝업 활성화 여부 변경 감지
  useEffect(() => {
    const body = document.body;
    if (display) body.style.overflow = "hidden";
    else body.style.overflow = "auto";
  }, [display]);

  return (
    <AnimatePresence>
      {display && (
        <Motion
          type="zoomIn"
          className="w-full h-full fixed left-0 top-0 z-40 pt-16 lg:pt-24 tlg:px-4 flex flex-col items-center backdrop-blur text-theme-2 dark:text-theme-w"
        >
          <div
            ref={thisModal}
            className="w-full sm:w-96 p-6 relative rounded-lg drop-shadow-default dark:drop-shadow-dark bg-theme-e dark:bg-theme-d-3"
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
        </Motion>
      )}
    </AnimatePresence>
  );
}
