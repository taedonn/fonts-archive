"use client";

import { onMouseDown, onMouseOut, onMouseUp } from "@/libs/common";
import Button from "@/modules/button";
import { AnimatePresence } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useTransition } from "react";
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

export default function DeleteCommentModal({
  display,
  close,
  font_id,
  comment_id,
  bundle_id,
  admin = false,
}: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  // router
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  const modalRef = useRef<HTMLDivElement>(null);

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 댓글 삭제
   */
  const handleDelete = (): void => {
    if (isPending) return;

    startTransition(async () => {
      try {
        const params = { font_id, comment_id, bundle_id };

        const res = admin
          ? await deleteCommentByAdmin(params)
          : await deleteComment(params);

        if (res.ok) router.refresh();
      } finally {
        close();
      }
    });
  };

  /**
   * 모달 영역 외 클릭 (항상 최신 close 참조, effect 재구독 없음)
   */
  const onClickOutside = useEffectEvent((e: MouseEvent): void => {
    if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
      close();
    }
  });

  /**
   * 키보드 이벤트 (항상 최신 handleDelete 참조, effect 재구독 없음)
   */
  const onKeydown = useEffectEvent((e: KeyboardEvent): void => {
    if (e.isComposing || e.repeat) return;

    if (e.key === "Escape") {
      close();
    }

    if (e.key === "Enter") {
      e.preventDefault();
      handleDelete();
    }
  });

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  // 이벤트 리스너 등록
  useEffect(() => {
    if (!display) return;

    document.addEventListener("mouseup", onClickOutside);
    window.addEventListener("keydown", onKeydown);

    return () => {
      document.removeEventListener("mouseup", onClickOutside);
      window.removeEventListener("keydown", onKeydown);
    };
  }, [display]);

  // 모달이 열려 있는 동안 body 스크롤 잠금
  useEffect(() => {
    if (!display) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [display]);

  return (
    <AnimatePresence>
      {display && (
        <Motion
          type="zoomIn"
          className="w-full h-full fixed left-0 top-0 z-40 pt-16 lg:pt-24 tlg:px-4 flex flex-col items-center backdrop-blur text-theme-2 dark:text-theme-w"
        >
          <div
            ref={modalRef}
            className="w-full sm:w-96 p-6 relative rounded-lg drop-shadow-default dark:drop-shadow-dark bg-theme-e dark:bg-theme-d-3"
          >
            <div className="w-full flex flex-col">
              <div className="font-medium">댓글 삭제</div>
              <button
                type="button"
                onClick={close}
                onMouseDown={(e) => onMouseDown(e, 0.9, true)}
                onMouseUp={onMouseUp}
                onMouseOut={onMouseOut}
                aria-label="닫기"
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
                    <button
                      type="button"
                      onClick={close}
                      className="w-full h-full"
                    >
                      취소
                    </button>
                  </Button>
                </div>
                <div className="w-1/2">
                  <Button>
                    <button
                      type="button"
                      onClick={handleDelete}
                      disabled={isPending}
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
