"use client";

import { onMouseDown, onMouseOut, onMouseUp } from "@/libs/common";
import Button from "@/modules/button";
import TextInput from "@/modules/textInput";
import { AnimatePresence } from "motion/react";
import { signOut } from "next-auth/react";
import React, {
  Dispatch,
  SetStateAction,
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useTransition,
} from "react";
import { deleteUserInfo } from "../../functions/fnApiUser";
import Motion from "../motion";

interface IProps {
  display: boolean;
  setDisplay: Dispatch<SetStateAction<boolean>>;
  user: IUser;
}

export default function DeleteUserModal({ display, setDisplay, user }: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const [isPending, startTransition] = useTransition();
  // 탈퇴 확인 문구
  const confirmText = `${user.user_id}/탈퇴한다`;

  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  const modalRef = useRef<HTMLDivElement>(null);

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [inputVal, setInputVal] = useState("");
  const [inputChk, setInputChk] = useState("");

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 입력값 변경 (TextInput 에 props 로 전달되므로 useCallback 유지)
   */
  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>): void => {
      setInputChk("");
      setInputVal(e.target.value);
    },
    [],
  );

  /**
   * 모달 닫기
   */
  const handleClose = (): void => {
    setInputVal("");
    setInputChk("");
    setDisplay(false);
  };

  /**
   * 회원 탈퇴
   */
  const handleDelete = (): void => {
    if (isPending) return;

    if (inputVal.trim() === "") {
      setInputChk("empty");
      return;
    }

    if (inputVal !== confirmText) {
      setInputChk("wrong-val");
      return;
    }

    startTransition(async () => {
      const res = await deleteUserInfo({
        user_no: user.user_no,
        file_name: `fonts-archive-user-${user.user_no}-profile-img.`,
      });

      if (res.ok) {
        await signOut({ callbackUrl: "/" });
      }
    });
  };

  /**
   * 모달 외부 클릭 (항상 최신 상태 참조, effect 재구독 없음)
   */
  const onClickOutside = useEffectEvent((e: MouseEvent): void => {
    if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
      handleClose();
    }
  });

  /**
   * 키보드 이벤트 (항상 최신 상태 참조, effect 재구독 없음)
   */
  const onKeydown = useEffectEvent((e: KeyboardEvent): void => {
    // 한글 IME 조합 중 Enter 로 탈퇴가 실행되지 않도록 방지
    if (e.isComposing || e.repeat) return;

    if (e.key === "Escape") {
      handleClose();
      return;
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

    document.addEventListener("mousedown", onClickOutside);
    window.addEventListener("keydown", onKeydown);

    return () => {
      document.removeEventListener("mousedown", onClickOutside);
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
          className="w-full h-full fixed left-0 top-0 z-40 pt-24 tlg:pt-16 tlg:px-4 flex flex-col justify-start items-center backdrop-blur"
        >
          <div
            ref={modalRef}
            className="w-96 txs:w-full p-6 relative rounded-lg drop-shadow-default dark:drop-shadow-dark bg-theme-e dark:bg-theme-d-3"
          >
            <div className="w-full flex flex-col text-theme-2 dark:text-theme-w">
              <div className="font-medium text-theme-2 dark:text-theme-w">
                정말 탈퇴 하시겠습니까?
              </div>
              <button
                type="button"
                onClick={handleClose}
                onMouseDown={(e) => onMouseDown(e, 0.9, true)}
                onMouseUp={onMouseUp}
                onMouseOut={onMouseOut}
                aria-label="닫기"
                className="w-8 h-8 absolute right-3 top-3 rounded-full text-theme-2 dark:text-theme-w hover:bg-theme-d hover:dark:bg-theme-d-6"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
              <div className="w-full mt-5 px-5 py-4 rounded-lg text-theme-2 dark:text-theme-w bg-theme-d dark:bg-theme-d-4">
                <h2 className="font-medium mb-2">회원 탈퇴 시 유의사항</h2>
                <div className="w-full text-sm flex gap-1.5 items-center text-theme-5 dark:text-theme-d-c">
                  <div className="w-1 h-1 rounded-full bg-theme-5 dark:bg-theme-d-c"></div>
                  <div>탈퇴 시 계정의 모든 정보는 삭제됩니다.</div>
                </div>
                <div className="w-full text-sm flex mt-1 gap-1.5 items-center text-theme-5 dark:text-theme-d-c">
                  <div className="w-1 h-1 rounded-full bg-theme-5 dark:bg-theme-d-c"></div>
                  <div>재가입 시에도 삭제된 정보는 복구되지 않습니다.</div>
                </div>
              </div>
              <h2 className="font-medium mt-8 mb-2">탈퇴하기</h2>
              <div className="text-sm text-theme-5 dark:text-theme-d-c flex items-center">
                아래 문구를 정확히 입력 후 탈퇴하기 버튼을 눌러주세요.
              </div>
              <TextInput
                onchange={handleInputChange}
                state={inputChk}
                stateMsg={[
                  { state: "", msg: "" },
                  { state: "empty", msg: "입력칸이 비어있습니다." },
                  { state: "wrong-val", msg: "입력값이 일치하지 않습니다." },
                ]}
                id="delete-confirm"
                placeholder={confirmText}
                isLabeled={false}
                marginTop={0.5}
              />
              <Button marginTop={1} color="red">
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isPending}
                  className="w-full h-full"
                >
                  {isPending ? (
                    <span className="loader border-2 border-theme-w border-b-theme-h-r w-4 h-4"></span>
                  ) : (
                    "회원 탈퇴하기"
                  )}
                </button>
              </Button>
            </div>
          </div>
        </Motion>
      )}
    </AnimatePresence>
  );
}
