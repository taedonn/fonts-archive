"use client";

import { onMouseDown, onMouseOut, onMouseUp } from "@/libs/common";

interface IProps {
  children: React.ReactNode;
  expand: boolean;
  enableReset: boolean;
  handleExpand: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleReset: () => void;
}

export default function Sidemenu(props: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  // props
  const { children, expand, handleExpand, enableReset, handleReset } = props;

  return (
    <div className={`${expand ? "w-80" : "w-0"} tlg:w-0 shrink-0 duration-200`}>
      <div
        className={`${
          expand ? "w-[calc(100%-320px)]" : "w-full"
        } tlg:w-full h-16 fixed z-10 top-16 right-0 duration-200`}
      >
        <div className="w-full h-full pl-8 tlg:pl-4 flex items-center bg-theme-w dark:bg-theme-d-2">
          <input
            type="checkbox"
            id="expand-filter"
            className="peer hidden"
            onChange={handleExpand}
            checked={expand}
          />
          <label
            htmlFor="expand-filter"
            onMouseDown={(e) => onMouseDown(e, 0.9, true)}
            onMouseUp={onMouseUp}
            onMouseOut={onMouseOut}
            className="px-4 py-1.5 text-sm font-medium rounded-full cursor-pointer bg-theme-h-e dark:bg-theme-d-3 hover:bg-theme-h-1 hover:dark:bg-theme-d-4 peer-checked:bg-theme-h-1 peer-checked:dark:bg-theme-f-8 tlg:peer-checked:bg-theme-h-e tlg:peer-checked:dark:bg-theme-d-3 peer-checked:hover:bg-theme-h-0 peer-checked:hover:dark:bg-theme-f-9 tlg:peer-checked:hover:bg-theme-h-e tlg:peer-checked:hover:dark:bg-theme-d-3 text-theme-h-1 dark:text-theme-f-8 hover:text-theme-w peer-checked:text-theme-w peer-checked:dark:text-theme-d-2 tlg:peer-checked:text-theme-h-1 tlg:peer-checked:dark:text-theme-f-8"
          >
            <i className="mr-1.5 bi bi-sliders2"></i>
            필터
          </label>
          <button
            onClick={handleReset}
            className={`${
              !enableReset
                ? "text-theme-b dark:text-theme-d-6 hover:bg-transparent cursor-default"
                : "text-theme-h-1 dark:text-theme-f-8 hover:bg-theme-h-e hover:dark:bg-theme-d-3"
            } ml-1.5 px-3 py-2 rounded-lg text-sm`}
            onMouseDown={(e) => onMouseDown(e, 0.9, enableReset)}
            onMouseUp={onMouseUp}
            onMouseOut={onMouseOut}
          >
            <i className="mr-2 fa-solid fa-rotate-right"></i>
            필터 초기화
          </button>
          <div className="w-full h-4 absolute left-0 -bottom-4 bg-linear-to-b from-theme-w dark:from-theme-d-2"></div>
        </div>
      </div>
      <div
        className={`${
          expand ? "left-0" : "-left-80"
        } w-80 h-full fixed z-10 top-0 flex items-end duration-200`}
      >
        <div className="w-full h-[calc(100%-4rem)] pt-16 p-8 custom-sm-scrollbar relative overflow-y-auto bg-theme-h-f dark:bg-theme-d-3">
          <div className="absolute right-8 top-3 flex items-center">
            <button
              onClick={handleReset}
              className={`${
                !enableReset
                  ? "text-theme-b dark:text-theme-d-6 hover:bg-transparent cursor-default"
                  : "text-theme-h-1 dark:text-theme-f-8 hover:bg-theme-h-e hover:dark:bg-theme-d-4"
              } mr-1 mt-0.5 px-3 py-2 rounded-lg text-sm`}
              onMouseDown={(e) => onMouseDown(e, 0.9, enableReset)}
              onMouseUp={onMouseUp}
              onMouseOut={onMouseOut}
            >
              <i className="mr-2 fa-solid fa-rotate-right"></i>
              필터 초기화
            </button>
            <input
              type="checkbox"
              id="expand"
              className="hidden"
              onChange={handleExpand}
              checked={expand}
            />
            <label
              htmlFor="expand"
              onMouseDown={(e) => onMouseDown(e, 0.8, true)}
              onMouseUp={onMouseUp}
              onMouseOut={onMouseOut}
              className="w-10 h-10 relative flex justify-center items-center text-3xl rounded-full cursor-pointer text-theme-2 dark:text-theme-w hover:bg-theme-h-e hover:dark:bg-theme-d-4"
            >
              <i className="bi bi-x"></i>
            </label>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
