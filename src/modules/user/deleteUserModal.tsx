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
  useRef,
  useState,
} from "react";
import { deleteUserInfo } from "../../functions/fnApiUser";
import Motion from "../motion";

interface IProps {
  display: boolean;
  setDisplay: Dispatch<SetStateAction<boolean>>;
  user: IUser;
}

export default function DeleteUserModal(props: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const { display, setDisplay, user } = props;

  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  const refSearchOutside = useRef<HTMLDivElement>(null);
  const isSubmitting = useRef<boolean>(false);
  const previousOverflow = useRef<string>("");

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [inputVal, setInputVal] = useState<string>("");
  const [inputChk, setInputChk] = useState<string>("");

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 입력값 초기화
   * @returns {void}
   */
  const resetInput = useCallback((): void => {
    setInputVal("");
    setInputChk("");
  }, []);

  /**
   * 회원 탈퇴 여부 변경 이벤트 핸들러
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const handleDeleteValChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>): void => {
      setInputChk("");
      setInputVal(e.target.value);
    },
    [],
  );

  /**
   * 회원 탈퇴 버튼 클릭 이벤트 핸들러
   * @returns {Promise<void>}
   */
  const handleDeleteBtnClick = useCallback(async (): Promise<void> => {
    if (isSubmitting.current) return;

    if (inputVal.trim() === "") {
      setInputChk("empty");
      return;
    }

    if (inputVal !== `${user.user_id}/탈퇴한다`) {
      setInputChk("wrong-val");
      return;
    }

    isSubmitting.current = true;
    setIsLoading(true);

    try {
      const res = await deleteUserInfo({
        user_no: user.user_no,
        file_name: `fonts-archive-user-${user.user_no}-profile-img.`,
      });

      if (res.ok) {
        await signOut({ callbackUrl: "/" });
      }
    } finally {
      isSubmitting.current = false;
      setIsLoading(false);
    }
  }, [inputVal, user]);

  /**
   * 모달 닫기
   * @returns {void}
   */
  const handleClose = useCallback((): void => {
    resetInput();
    setDisplay(false);
  }, [resetInput, setDisplay]);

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

    const handleClickOutside = (e: MouseEvent): void => {
      if (
        refSearchOutside.current &&
        !refSearchOutside.current.contains(e.target as Node)
      ) {
        handleClose();
      }
    };

    const handleKeydown = (e: KeyboardEvent): void => {
      if (e.key === "Escape") {
        handleClose();
        return;
      }

      if (e.key === "Enter") {
        e.preventDefault();
        void handleDeleteBtnClick();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeydown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeydown);
    };
  }, [display, handleClose, handleDeleteBtnClick]);

  /**
   * 모달 활성화 시 body 스크롤 제어
   */
  useEffect(() => {
    if (!display) return;

    const body = document.body;
    previousOverflow.current = body.style.overflow;
    body.style.overflow = "hidden";

    return () => {
      body.style.overflow = previousOverflow.current;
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
            ref={refSearchOutside}
            className="w-96 txs:w-full p-6 relative rounded-lg drop-shadow-default dark:drop-shadow-dark bg-theme-e dark:bg-theme-d-3"
          >
            <div className="w-full flex flex-col text-theme-2 dark:text-theme-w">
              <div className="font-medium text-theme-2 dark:text-theme-w">
                정말 탈퇴 하시겠습니까?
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
                onchange={handleDeleteValChange}
                state={inputChk}
                stateMsg={[
                  { state: "", msg: "" },
                  { state: "empty", msg: "입력칸이 비어있습니다." },
                  { state: "wrong-val", msg: "입력값이 일치하지 않습니다." },
                ]}
                id="delete-confirm"
                placeholder={`${user.user_id}/탈퇴한다`}
                isLabeled={false}
                marginTop={0.5}
              />
              <Button marginTop={1} color="red">
                <button
                  onClick={handleDeleteBtnClick}
                  className="w-full h-full"
                >
                  {isLoading === true ? (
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
