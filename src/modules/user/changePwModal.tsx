"use client";

import { onMouseDown, onMouseOut, onMouseUp } from "@/libs/common";
import Button from "@/modules/button";
import TextInput from "@/modules/textInput";
import { AnimatePresence } from "motion/react";
import React, {
  Dispatch,
  SetStateAction,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { comparePw, updatePw } from "../../functions/fnApiUser";
import Motion from "../motion";

// 비밀번호 패턴: 영문, 숫자, 특수문자 포함 8~20자
const PW_PATTERN = /^(?=.*?[a-zA-Z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,20}$/;

// current: 현재 비밀번호 / next: 새 비밀번호 / confirm: 새 비밀번호 확인
type PwField = "current" | "next" | "confirm";
type PwState = Record<PwField, string>;

const EMPTY_STATE: PwState = { current: "", next: "", confirm: "" };

interface IFormProps {
  id: string;
  auth: string;
  success: () => void;
  onClose: () => void;
}

/**
 * 폼 컴포넌트
 */
function ChangePwForm({ id, auth, success, onClose }: IFormProps) {
  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  const refOutside = useRef<HTMLDivElement>(null);

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  // 로딩 여부
  const [isLoading, setIsLoading] = useState<boolean>(false);
  // 입력값
  const [values, setValues] = useState<PwState>(EMPTY_STATE);
  // 검증 상태 ("" 이면 정상)
  const [checks, setChecks] = useState<PwState>(EMPTY_STATE);

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 검증 상태 변경
   * @param {PwField} field
   * @param {string} state
   * @returns {void}
   */
  const setCheck = (field: PwField, state: string): void => {
    setChecks((prev) => ({ ...prev, [field]: state }));
  };

  /**
   * 인풋 변경 이벤트 핸들러 생성
   * @param {PwField} field
   * @returns {(e: React.ChangeEvent<HTMLInputElement>) => void}
   */
  const handleChange =
    (field: PwField): ((e: React.ChangeEvent<HTMLInputElement>) => void) =>
    (e: React.ChangeEvent<HTMLInputElement>): void => {
      setCheck(field, "");
      setValues((prev) => ({ ...prev, [field]: e.target.value }));
    };

  /**
   * 입력값 검증 (첫 번째로 걸린 항목만 표시)
   * @returns {boolean}
   */
  const validate = (): boolean => {
    const { current, next, confirm } = values;

    if (current === "") {
      setCheck("current", "empty");
      return false;
    }
    if (next === "") {
      setCheck("next", "empty");
      return false;
    }
    if (next === current) {
      setCheck("next", "unchanged");
      return false;
    }
    if (!PW_PATTERN.test(next)) {
      setCheck("next", "invalid");
      return false;
    }
    if (confirm === "") {
      setCheck("confirm", "empty");
      return false;
    }
    if (confirm !== next) {
      setCheck("confirm", "invalid");
      return false;
    }

    return true;
  };

  /**
   * 비밀번호 변경 (폼 제출 이벤트 핸들러)
   * @param {React.FormEvent<HTMLFormElement>} e
   * @returns {Promise<void>}
   */
  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    e.preventDefault();
    if (isLoading || !validate()) return;

    setIsLoading(true);

    try {
      const compareRes = await comparePw({ id, pw: values.current, auth });
      if (!compareRes.ok || !compareRes.compare) {
        setCheck("current", "invalid");
        return;
      }

      const updateRes = await updatePw({ id, pw: values.next, auth });
      if (!updateRes.ok) {
        setCheck("current", "invalid");
        return;
      }

      success();
      onClose();
    } catch {
      setCheck("current", "invalid");
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  // Esc 키 / 모달 영역 외 클릭 시 닫기
  useEffect(() => {
    const handleKeydown = (e: KeyboardEvent): void => {
      // 한글 입력(조합) 중 keydown이 두 번 실행되는 현상 방지
      if (e.isComposing) return;
      if (e.key === "Escape") onClose();
    };

    const handlePointerDown = (e: PointerEvent): void => {
      if (
        refOutside.current &&
        !refOutside.current.contains(e.target as Node)
      ) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeydown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeydown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [onClose]);

  return (
    <div
      ref={refOutside}
      className="w-96 txs:w-full p-6 relative rounded-lg drop-shadow-default dark:drop-shadow-dark text-theme-2 dark:text-theme-w bg-theme-e dark:bg-theme-d-3"
    >
      <div className="w-full flex flex-col">
        <div className="font-medium">비밀번호 변경 안내</div>
        <button
          type="button"
          aria-label="닫기"
          onClick={onClose}
          onMouseDown={(e) => onMouseDown(e, 0.9, true)}
          onMouseUp={onMouseUp}
          onMouseOut={onMouseOut}
          className="w-8 h-8 absolute right-3 top-3 rounded-full hover:bg-theme-d hover:dark:bg-theme-d-6"
        >
          <i className="fa-solid fa-xmark"></i>
        </button>
        <form onSubmit={handleSubmit} className="w-full">
          <TextInput
            onchange={handleChange("current")}
            state={checks.current}
            stateMsg={[
              { state: "", msg: "" },
              { state: "empty", msg: "비밀번호를 입력해 주세요." },
              { state: "invalid", msg: "비밀번호가 일치하지 않습니다." },
            ]}
            type="password"
            id="current-pw"
            autocomplete="current-password"
            tabindex={1}
            placeholder="현재 비밀번호를 입력해 주세요."
            label="현재 비밀번호"
            marginTop={2}
          />
          <TextInput
            onchange={handleChange("next")}
            state={checks.next}
            stateMsg={[
              { state: "", msg: "" },
              { state: "empty", msg: "새 비밀번호를 입력해 주세요." },
              { state: "unchanged", msg: "기존 비밀번호와 동일합니다." },
              { state: "invalid", msg: "비밀번호 형식이 올바르지 않습니다." },
            ]}
            type="password"
            id="new-pw"
            autocomplete="new-password"
            tabindex={2}
            placeholder="새 비밀번호를 입력해 주세요."
            label="새 비밀번호 입력"
            marginTop={1}
          />
          <TextInput
            onchange={handleChange("confirm")}
            state={checks.confirm}
            stateMsg={[
              { state: "", msg: "" },
              { state: "empty", msg: "새 비밀번호를 입력해 주세요." },
              { state: "invalid", msg: "새 비밀번호와 일치하지 않습니다." },
            ]}
            type="password"
            id="new-pw-confirm"
            autocomplete="new-password"
            tabindex={3}
            placeholder="새 비밀번호를 재입력해 주세요."
            label="새 비밀번호 확인"
            marginTop={1}
          />
          <div className="w-full mt-5 px-5 py-4 rounded-lg text-theme-2 dark:text-theme-w bg-theme-d dark:bg-theme-d-4">
            <h2 className="font-medium mb-2">비밀번호 변경 시 유의사항</h2>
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
              type="submit"
              disabled={isLoading}
              className="w-full h-full"
            >
              {isLoading ? (
                <span className="loader border-2 border-theme-h-e dark:border-theme-d-6 border-b-theme-h-1 dark:border-b-theme-f-8 w-4 h-4"></span>
              ) : (
                "비밀번호 변경하기"
              )}
            </button>
          </Button>
        </form>
      </div>
    </div>
  );
}

interface IProps {
  display: boolean;
  setDisplay: Dispatch<SetStateAction<boolean>>;
  success: () => void;
  id: string;
  auth: string;
}

/**
 * 메인 컴포넌트
 */
export default function ChangePwModal(props: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const { display, setDisplay, success, id, auth } = props;

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  const handleClose = useCallback(() => setDisplay(false), [setDisplay]);

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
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
          <ChangePwForm
            id={id}
            auth={auth}
            success={success}
            onClose={handleClose}
          />
        </Motion>
      )}
    </AnimatePresence>
  );
}
