"use client";

import { onMouseDown, onMouseOut, onMouseUp } from "@/libs/common";

interface IProps {
  children: React.ReactNode;
  color?: string;
  height?: number;
  marginTop?: number;
  marginBottom?: number;
  mouseScale?: number;
}

export default function Button(props: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const {
    children,
    color = "main",
    height = 3,
    marginTop = 0,
    marginBottom = 0,
    mouseScale = 0.9,
  } = props;

  return (
    <div
      style={{
        height: height + "rem",
        marginTop: marginTop + "rem",
        marginBottom: marginBottom + "rem",
      }}
      onMouseDown={(e) => onMouseDown(e, mouseScale, true)}
      onMouseUp={onMouseUp}
      onMouseOut={onMouseOut}
      className={`${
        color === "main"
          ? "bg-theme-h-1 dark:bg-theme-f-8  hover:bg-theme-h-0 hover:dark:bg-theme-f-9 text-theme-w dark:text-theme-d-2"
          : color === "red"
            ? "bg-theme-h-r hover:bg-theme-h-rh text-theme-w"
            : color === "light"
              ? "bg-theme-f dark:bg-theme-d-3 hover:bg-theme-e hover:dark:bg-theme-d-4 text-theme-2 dark:text-theme-w"
              : "bg-theme-e dark:bg-theme-d-4 hover:bg-theme-d hover:dark:bg-theme-d-6 text-theme-2 dark:text-theme-w"
      } w-full flex justify-center items-center rounded-lg selection:bg-transparent`}
    >
      {children}
    </div>
  );
}
