"use client";

import { useEffect, useState } from "react";

interface IStateMsg {
  state: string;
  msg: string;
}

interface IProps {
  onchange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  id: string;
  stateMsg?: Array<IStateMsg>;
  state?: string;
  type?: string;
  value?: string;
  disabled?: boolean;
  tabindex?: number;
  autocomplete?: string;
  placeholder?: string;
  label?: string;
  isLabeled?: boolean;
  marginTop?: number;
  color?: string;
}

export default function TextInput(props: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const {
    onchange = () => {},
    id,
    stateMsg = [{ state: "", msg: "" }],
    state = "",
    type = "text",
    value = "",
    disabled = false,
    tabindex = 1,
    autocomplete = "on",
    placeholder = "",
    label = "",
    isLabeled = true,
    marginTop = 0,
    color = "",
  } = props;

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  const returnMsg = (states: Array<IStateMsg>) => {
    const obj = states.find((obj: IStateMsg) => obj.state === state);
    return obj ? obj.msg : "";
  };

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [thisState, setThisState] = useState<string>(state);
  const [thisStateMsg, setThisStateMsg] = useState<string>(returnMsg(stateMsg));

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  useEffect(() => {
    setThisState(state);
    setThisStateMsg(returnMsg(stateMsg));
  }, [state, stateMsg]);

  return (
    <>
      {isLabeled && (
        <label
          htmlFor={id}
          style={{ marginTop: marginTop + "rem" }}
          className="w-full flex justify-between items-center font-medium ml-px"
        >
          {label}
        </label>
      )}
      <input
        onChange={onchange}
        type={type}
        defaultValue={value}
        disabled={disabled}
        id={id}
        tabIndex={tabindex}
        autoComplete={autocomplete}
        placeholder={placeholder}
        style={{ marginTop: isLabeled ? "0.5rem" : marginTop + "rem" }}
        className={`${
          thisState === ""
            ? "focus:border-theme-h-1 focus:dark:border-theme-f-8"
            : "border-theme-h-r focus:border-theme-h-r"
        } ${isLabeled ? "mt-2" : ""} ${
          color === ""
            ? "border-theme-d dark:border-theme-d-4 bg-theme-d dark:bg-theme-d-4"
            : "border-theme-f dark:border-theme-d-3 bg-theme-f dark:bg-theme-d-3"
        } w-full text-base px-3.5 py-3 rounded-lg border-2 placeholder-theme-5 dark:placeholder-theme-d-c`}
      />
      {thisState !== "" && (
        <div className="text-xs text-theme-h-r mt-2 ml-4">{thisStateMsg}</div>
      )}
    </>
  );
}
