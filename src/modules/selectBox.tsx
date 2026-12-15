"use client";

import { AnimatePresence } from "motion/react";
import React, {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import Motion from "./motion";

interface IProps {
  height?: number;
  title: string;
  icon: string;
  value: string;
  select: string;
  options: IOption[];
  optionChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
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
  const optionListHeight =
    options.length >= 5 ? "13.5rem" : options.length * 2.5 + 1 + "rem";
  const selectedName = options.find((option) => option.value === select)?.name;

  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  const id = useId();
  const refSelect = useRef<HTMLLabelElement>(null);
  const refOption = useRef<HTMLDivElement>(null);

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  // 팝업 열림 여부 (checkbox를 controlled로 관리)
  const [open, setOpen] = useState<boolean>(false);
  // 팝업 방향: 화면 아래 공간이 부족하면 위로 펼침
  const [placement, setPlacement] = useState<"top" | "bottom">("bottom");

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  // 팝업 방향 계산 (paint 전에 실행되어 깜빡임 없음)
  useLayoutEffect(() => {
    if (!open || !refSelect.current || !refOption.current) return;

    const label = refSelect.current;
    const option = refOption.current;

    const labelBottom = label.getBoundingClientRect().top + label.offsetHeight;
    const optionHeight = option.offsetHeight + 4;

    setPlacement(
      window.innerHeight <= labelBottom + optionHeight ? "top" : "bottom",
    );
  }, [open]);

  // 열려 있을 때만 외부 클릭 / 스크롤 감지
  useEffect(() => {
    if (!open) return;

    const close = () => setOpen(false);

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        !refSelect.current?.contains(target) &&
        !refOption.current?.contains(target)
      ) {
        close();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("scroll", close, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("scroll", close);
    };
  }, [open]);

  return (
    <div className="custom-sm-scrollbar w-full relative">
      <input
        type="checkbox"
        id={`select-${id}`}
        checked={open}
        onChange={(e) => setOpen(e.target.checked)}
        className="peer hidden"
      />
      <label
        ref={refSelect}
        htmlFor={`select-${id}`}
        style={{ height: height + "rem" }}
        className="group px-4 flex justify-between items-center rounded-lg border-2 cursor-pointer text-theme-2 dark:text-theme-w hover:bg-theme-e hover:dark:bg-theme-d-4 peer-checked:hover:bg-transparent border-transparent peer-checked:border-theme-h-1 peer-checked:dark:border-theme-f-8"
      >
        <div className="flex items-center gap-3">
          {icon !== "none" && <i className={`text-lg bi ${icon}`}></i>}
          <span className="font-medium selection:bg-transparent">
            {title}
            <span className="ml-1 font-normal text-theme-h-1 dark:text-theme-f-8">
              [{selectedName ?? ""}]
            </span>
          </span>
        </div>
        <i className="group-peer-checked:rotate-180 duration-100 fa-solid fa-angle-down"></i>
      </label>
      <AnimatePresence>
        {open && (
          <Motion
            type={placement === "top" ? "fadeDown" : "fadeUp"}
            ref={refOption}
            style={{
              height: optionListHeight,
              ...(placement === "top"
                ? { top: "auto", bottom: height + 0.25 + "rem" }
                : { top: height + "rem", bottom: "auto" }),
            }}
            className={`custom-sm-scrollbar h-max w-full absolute z-20 left-0 mt-1 py-2 rounded-lg overflow-y-auto duration-100 bg-theme-w dark:bg-theme-d-4 drop-shadow-default dark:drop-shadow-dark`}
          >
            {options.map((option) => {
              return (
                <div key={option.value} className="w-full text-sm">
                  <input
                    type="radio"
                    id={`option-${id}-${option.value}`}
                    name={`option-${value}`}
                    value={option.value}
                    checked={select === option.value}
                    onChange={(e) => {
                      optionChange(e);
                      setOpen(false);
                    }}
                    className="peer hidden"
                  />
                  <label
                    htmlFor={`option-${id}-${option.value}`}
                    className="w-full px-5 py-2.5 block selection:bg-transparent cursor-pointer hover:bg-theme-e hover:dark:bg-theme-d-6 peer-checked:bg-theme-h-e peer-checked:dark:bg-theme-f-8 text-theme-2 dark:text-theme-w peer-checked:dark:text-theme-d-2"
                  >
                    {option.name}
                  </label>
                </div>
              );
            })}
          </Motion>
        )}
      </AnimatePresence>
    </div>
  );
}
