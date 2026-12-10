"use client";

import { throttle } from "lodash";
import { useEffect, useRef } from "react";

interface IProps {
  height?: number;
  title: string;
  icon: string;
  value: string;
  select: string;
  options: any;
  optionChange: any;
}

interface IOption {
  value: string;
  name: string;
}

export default function SelectBox(props: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  // props
  const {
    height = 4,
    title,
    icon,
    value,
    select,
    options,
    optionChange,
  } = props;

  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  const refSelect = useRef<HTMLLabelElement>(null);
  const refOption = useRef<HTMLDivElement>(null);

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 셀렉트 박스 변경 이벤트 핸들러
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const label = document.getElementById(`label-${value}`) as HTMLLabelElement;
    const option = document.getElementById(
      `option-${value}-wrap`,
    ) as HTMLDivElement;

    // 넓이 계산 후 팝업 펼치기/접기
    const labelBottom = label.getBoundingClientRect().top + label.offsetHeight;
    const optionHeight = option.offsetHeight + 4;

    if (e.target.checked) {
      if (window.innerHeight <= labelBottom + optionHeight) {
        option.style.top = "auto";
        option.style.bottom = height + 0.25 + "rem";
        option.classList.add("animate-fade-in-from-top");
        setTimeout(function () {
          option.classList.remove("animate-fade-in-from-top");
        }, 600);
      } else {
        option.style.top = height + "rem";
        option.style.bottom = "auto";
        option.classList.add("animate-fade-in-account");
        setTimeout(function () {
          option.classList.remove("animate-fade-in-account");
        }, 600);
      }
    }
  };

  /**
   * 셀렉트 박스 선택 해제 이벤트 핸들러
   * @returns {void}
   */
  const handleChangeClose = (): void => {
    const input = document.getElementById(
      `select-${value}`,
    ) as HTMLInputElement;
    if (input) input.checked = false;
  };

  /**
   * 선택된 옵션명 추출
   * @param {string} select
   * @returns {string}
   */
  const fetchOptionName = (select: string): string => {
    const fetchedOption = options.find(
      (option: IOption) => option.value === select,
    );
    return fetchedOption.name;
  };

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  // 셀렉트 박스 외 영역 클릭
  useEffect(() => {
    function handleClickOutside(e: Event) {
      const selectInput = document.getElementById(
        `select-${value}`,
      ) as HTMLInputElement;
      if (
        refSelect?.current &&
        !refSelect.current.contains(e.target as Node) &&
        refOption.current &&
        !refOption.current.contains(e.target as Node)
      ) {
        selectInput.checked = false;
      }
    }
    document.addEventListener("mouseup", handleClickOutside);
    return () => document.removeEventListener("mouseup", handleClickOutside);
  }, [value, refOption]);
  // 스크롤 제어
  useEffect(() => {
    const throttledScroll = throttle(handleChangeClose, 500);
    window.addEventListener("scroll", throttledScroll);
    return () => window.removeEventListener("scroll", throttledScroll);
  });

  return (
    <div className="custom-sm-scrollbar w-full relative">
      <input
        type="checkbox"
        id={`select-${value}`}
        onChange={handleChange}
        className="peer hidden"
      />
      <label
        ref={refSelect}
        htmlFor={`select-${value}`}
        id={`label-${value}`}
        style={{ height: height + "rem" }}
        className="group px-4 flex justify-between items-center rounded-lg border-2 cursor-pointer text-theme-2 dark:text-theme-w hover:bg-theme-e hover:dark:bg-theme-d-4 peer-checked:hover:bg-transparent border-transparent peer-checked:border-theme-h-1 peer-checked:dark:border-theme-f-8"
      >
        <div className="flex items-center gap-3">
          {icon !== "none" && <i className={`text-lg bi ${icon}`}></i>}
          <span className="font-medium selection:bg-transparent">
            {title}
            <span className="ml-1 font-normal text-theme-h-1 dark:text-theme-f-8">
              [{fetchOptionName(select)}]
            </span>
          </span>
        </div>
        <i className="group-peer-checked:rotate-180 duration-100 fa-solid fa-angle-down"></i>
      </label>
      <div
        ref={refOption}
        id={`option-${value}-wrap`}
        style={{
          height:
            options.length >= 5 ? "13.5rem" : options.length * 2.5 + 1 + "rem",
        }}
        className="custom-sm-scrollbar hidden peer-checked:block h-0 peer-checked:h-max w-full absolute z-20 left-0 mt-1 py-2 rounded-lg overflow-y-auto duration-100 bg-theme-w dark:bg-theme-d-4 drop-shadow-default dark:drop-shadow-dark"
      >
        {options &&
          options.map((option: IOption) => {
            return (
              <div key={option.value} className="w-full text-sm">
                <input
                  type="radio"
                  id={`option-${value}-${option.value}`}
                  name={`option-${value}`}
                  value={option.value}
                  checked={select === option.value ? true : false}
                  onChange={(e) => {
                    optionChange(e);
                    handleChangeClose();
                  }}
                  className="peer hidden"
                />
                <label
                  htmlFor={`option-${value}-${option.value}`}
                  className="w-full px-5 py-2.5 block selection:bg-transparent cursor-pointer hover:bg-theme-e hover:dark:bg-theme-d-6 peer-checked:bg-theme-h-e peer-checked:dark:bg-theme-f-8 text-theme-2 dark:text-theme-w peer-checked:dark:text-theme-d-2"
                >
                  {option.name}
                </label>
              </div>
            );
          })}
      </div>
    </div>
  );
}
