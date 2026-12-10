"use client";

import { onMouseDown, onMouseOut, onMouseUp } from "@/libs/common";
import Button from "@/modules/button";
import TextInput from "@/modules/textInput";
import React, {
  Dispatch,
  SetStateAction,
  useEffect,
  useRef,
  useState,
} from "react";
import { comparePw, updatePw } from "../../functions/fnApiUser";

interface IProps {
  display: boolean;
  setDisplay: Dispatch<SetStateAction<boolean>>;
  success: () => void;
  id: string;
  auth: string;
}

export default function ChangePwModal(props: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const { display, setDisplay, success, id, auth } = props;

  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  const refSearchOutside = useRef<HTMLDivElement>(null);

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [currentPwVal, setCurrentPwVal] = useState<string>("");
  const [currentPwChk, setCurrentPwChk] = useState<string>("");
  const [newPwVal, setNewPwVal] = useState<string>("");
  const [newPwChk, setNewPwChk] = useState<string>("");
  const [newPwConfirmVal, setNewPwConfirmVal] = useState<string>("");
  const [newPwConfirmChk, setNewPwConfirmChk] = useState<string>("");

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 현재 비밀번호 인풋 변경 이벤트 핸들러
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const handleCurrentPwChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ): void => {
    setCurrentPwChk("");
    setCurrentPwVal(e.target.value);
  };

  /**
   * 새 비밀번호 입력 인풋 변경 이벤트 핸들러
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const handleNewPwChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setNewPwChk("");
    setNewPwVal(e.target.value);
  };

  /**
   * 새 비밀번호 확인 인풋 변경 이벤트 핸들러
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const handleNewPwConfirmChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ): void => {
    setNewPwConfirmChk("");
    setNewPwConfirmVal(e.target.value);
  };

  /**
   * 비밀번호 변경
   * @returns {Promise<void>}
   */
  const handlePwChangeClick = async (): Promise<void> => {
    // 비밀번호 패턴
    const pwPattern = /^(?=.*?[a-zA-Z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,20}$/;

    if (currentPwVal === "") setCurrentPwChk("empty");
    else if (newPwVal === "") setNewPwChk("empty");
    else if (newPwVal == currentPwVal) setNewPwChk("unchanged");
    else if (!pwPattern.test(newPwVal)) setNewPwChk("invalid");
    else if (newPwConfirmVal === "") setNewPwConfirmVal("empty");
    else if (newPwConfirmVal !== newPwVal) setNewPwConfirmChk("invalid");
    else {
      setIsLoading(true);

      try {
        const compareRes = await comparePw({
          id: id,
          pw: currentPwVal,
          auth: auth,
        });

        if (compareRes.ok && compareRes.compare) {
          const updateRes = await updatePw({
            id: id,
            pw: newPwVal,
            auth: auth,
          });

          if (updateRes.ok) {
            success();
            setDisplay(false);
            setCurrentPwVal("");
            setCurrentPwChk("");
            setNewPwVal("");
            setNewPwChk("");
            setNewPwConfirmVal("");
            setNewPwConfirmChk("");
          } else {
            setCurrentPwChk("invalid");
          }
        } else {
          setCurrentPwChk("invalid");
        }
      } catch {
        setCurrentPwChk("invalid");
      } finally {
        setIsLoading(false);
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
      if (
        refSearchOutside?.current &&
        !refSearchOutside.current.contains(e.target as Node)
      ) {
        setCurrentPwVal("");
        setCurrentPwChk("");
        setNewPwVal("");
        setNewPwChk("");
        setNewPwConfirmVal("");
        setNewPwConfirmChk("");
        setDisplay(false);
      }
    };

    // ESC 키 입력 시 모달창 닫기
    const keys: any = [];
    const handleKeydown = (e: KeyboardEvent) => {
      keys[e.key] = true;
      if (display === true && keys["Escape"]) {
        setCurrentPwVal("");
        setCurrentPwChk("");
        setNewPwVal("");
        setNewPwChk("");
        setNewPwConfirmVal("");
        setNewPwConfirmChk("");
        setDisplay(false);
      }

      if (display === true && keys["Enter"]) {
        handlePwChangeClick();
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

  return (
    <>
      {display && (
        <div className="w-full h-full fixed left-0 top-0 z-40 pt-24 tlg:pt-16 tlg:px-4 flex flex-col justify-start items-center backdrop-blur">
          <div
            ref={refSearchOutside}
            className="w-96 txs:w-full p-6 relative rounded-lg animate-zoom-in drop-shadow-default dark:drop-shadow-dark text-theme-2 dark:text-theme-w bg-theme-e dark:bg-theme-d-3"
          >
            <div className="w-full flex flex-col">
              <div className="font-medium">비밀번호 변경 안내</div>
              <button
                onClick={close}
                onMouseDown={(e) => onMouseDown(e, 0.9, true)}
                onMouseUp={onMouseUp}
                onMouseOut={onMouseOut}
                className="w-8 h-8 absolute right-3 top-3 rounded-full hover:bg-theme-d hover:dark:bg-theme-d-6"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
              <form onSubmit={(e) => e.preventDefault()} className="w-full">
                <TextInput
                  onchange={handleCurrentPwChange}
                  state={currentPwChk}
                  stateMsg={[
                    { state: "", msg: "" },
                    { state: "empty", msg: "비밀번호를 입력해 주세요." },
                    { state: "invalid", msg: "비밀번호가 일치하지 않습니다." },
                  ]}
                  type="password"
                  id="current-pw"
                  autocomplete="current-pw"
                  tabindex={1}
                  placeholder="현재 비밀번호를 입력해 주세요."
                  label="현재 비밀번호"
                  marginTop={2}
                />
                <TextInput
                  onchange={handleNewPwChange}
                  state={newPwChk}
                  stateMsg={[
                    { state: "", msg: "" },
                    { state: "empty", msg: "새 비밀번호를 입력해 주세요." },
                    { state: "unchanged", msg: "기존 비밀번호와 동일합니다." },
                    {
                      state: "invalid",
                      msg: "비밀번호 형식이 올바르지 않습니다.",
                    },
                  ]}
                  type="password"
                  id="new-pw"
                  autocomplete="new-pw"
                  tabindex={2}
                  placeholder="새 비밀번호를 입력해 주세요."
                  label="새 비밀번호 입력"
                  marginTop={1}
                />
                <TextInput
                  onchange={handleNewPwConfirmChange}
                  state={newPwConfirmChk}
                  stateMsg={[
                    { state: "", msg: "" },
                    { state: "empty", msg: "새 비밀번호를 입력해 주세요." },
                    {
                      state: "invalid",
                      msg: "새 비밀번호와 일치하지 않습니다.",
                    },
                  ]}
                  type="password"
                  id="new-pw-confirm"
                  autocomplete="new-pw-confirm"
                  tabindex={3}
                  placeholder="새 비밀번호를 재입력해 주세요."
                  label="새 비밀번호 확인"
                  marginTop={1}
                />
                <div className="w-full mt-5 px-5 py-4 rounded-lg text-theme-2 dark:text-theme-w bg-theme-d dark:bg-theme-d-4">
                  <h2 className="font-medium mb-2">
                    비밀번호 변경 시 유의사항
                  </h2>
                  <div className="w-full text-sm flex gap-1.5 items-center text-theme-5 dark:text-theme-d-c">
                    <div className="w-1 h-1 rounded-full bg-theme-5 dark:bg-theme-d-c"></div>
                    <div>영문, 숫자, 특수문자 포함 8~20자 조합</div>
                  </div>
                  <div className="w-full text-sm flex gap-1.5 mt-1 items-center text-theme-5 dark:text-theme-d-c">
                    <div className="w-1 h-1 rounded-full bg-theme-5 dark:bg-theme-d-c"></div>
                    <div>비밀번호 변경 완료 시, 즉시 반영됩니다.</div>
                  </div>
                </div>
                <Button marginTop={0.75}>
                  <button
                    onClick={handlePwChangeClick}
                    className="w-full h-full"
                  >
                    {isLoading === true ? (
                      <span className="loader border-2 border-theme-h-e dark:border-theme-d-6 border-b-theme-h-1 dark:border-b-theme-f-8 w-4 h-4"></span>
                    ) : (
                      "비밀번호 변경하기"
                    )}
                  </button>
                </Button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
