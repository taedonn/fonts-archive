"use client";

import { searchFontsByKeyword } from "@/functions/fnApiFont";
import { onMouseDown, onMouseOut, onMouseUp } from "@/libs/common";
import { useQuery } from "@tanstack/react-query";
import { debounce } from "lodash";
import { AnimatePresence } from "motion/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import Motion from "../motion";

interface IProps {
  deviceType: "WINDOWS" | "MAC" | "IOS" | "AOS" | null;
  isSearchActive: boolean;
  handleOpen: () => void;
  handleClose: () => void;
}

export default function FontSearch(props: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  // props
  const { deviceType, isSearchActive, handleOpen, handleClose } = props;
  // router
  const router = useRouter();
  // pathname
  const pathname = usePathname();

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  // 검색 키워드
  const [keyword, setKeyword] = useState<string>("");
  // 활성화된 폰트
  const [activeEl, setActiveEl] = useState<number>(0);
  // 전체 폰트
  const [totalEl, setTotalEl] = useState<number>(0);
  // 키보드 다운 여부
  const [isKeyDown, setIsKeyDown] = useState<boolean>(false);

  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  const parentRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLAnchorElement>(null);
  const outsideRef = useRef<HTMLDivElement>(null);

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 검색 결과 마우스 오버 시 폰트 활성화
   * @param {number} idx
   * @returns {void}
   */
  const handleLinkMouseOver = (idx: number): void => {
    if (!isKeyDown) setActiveEl(idx);
  };

  /** 폰트 검색어 변경 디바운스로 메모리 최적화 */
  const debouncedSearch = debounce((e) => {
    setKeyword(e.target.value);
  }, 500);

  /**
   * 폰트 검색어 변경 이벤트 핸들러
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>): void => {
    debouncedSearch(e);
  };

  /**
   * 검색 영역 외 클릭 이벤트 핸들러
   * @param {Event} e
   * @returns {void}
   */
  const handleOutsideClick = (e: Event): void => {
    if (outsideRef?.current && !outsideRef.current.contains(e.target as Node)) {
      handleClose();
    }
  };

  /**
   * =====================================================================
   *  useQuery 선언부
   * =====================================================================
   */
  const { isLoading, isRefetching, data } = useQuery({
    queryKey: ["searchFontsByKeyword", keyword],
    queryFn: async () => {
      console.log("keyword", keyword);
      if (keyword === "") {
        setActiveEl(0);
        setTotalEl(0);
        return null;
      }

      try {
        const res = await searchFontsByKeyword({
          keyword,
        });
        if (res.ok) {
          setActiveEl(0);
          setTotalEl(res.fonts.length);
          return res.fonts || [];
        }
      } catch {}

      setActiveEl(0);
      setTotalEl(0);
      return null;
    },
    refetchOnWindowFocus: false,
    enabled: !!isSearchActive,
  });

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  // 초기 로딩 감지
  useEffect(() => {
    const keys: any = [];
    const handleKeydown = (e: KeyboardEvent) => {
      // 한글로 쓸 때 keydown이 두번 실행되는 현상 방지
      if (e.isComposing) return;

      keys[e.key] = true;
      // PC 환경 체크
      if (deviceType === "MAC") {
        if (keys["Meta"] && keys["k"]) {
          handleOpen();
          e.preventDefault();
        }
        if (keys["Escape"]) {
          handleClose();
        }
      } else {
        if (keys["Control"] && keys["k"]) {
          handleOpen();
          e.preventDefault();
        }
        if (keys["Escape"]) {
          handleClose();
        }
      }

      // 검색창 보임/숨김 체크
      if (keys["ArrowUp"] && isSearchActive) {
        // 키다운 시 isKeyDown state를 true로 변경
        setIsKeyDown(true);

        if (activeEl > 0) {
          setActiveEl(activeEl - 1);
        }
        e.preventDefault();
      }
      if (keys["ArrowDown"] && isSearchActive) {
        // 키다운 시 isKeyDown state를 true로 변경
        setIsKeyDown(true);

        if (activeEl < totalEl - 1) {
          setActiveEl(activeEl + 1);
        } else if (activeEl === totalEl - 1) {
          setActiveEl(0);
        }
        e.preventDefault();
      }

      // 엔터키 눌렀을 때 해당 페이지로 이동s
      if (keys["Enter"] && activeRef.current) {
        router.push(activeRef.current.href);
      }
    };
    const handleKeyup = (e: KeyboardEvent) => {
      keys[e.key] = false;

      // 키업 시 isKeyDown state를 false로 변경
      setIsKeyDown(false);
    };

    window.addEventListener("keydown", handleKeydown, false);
    window.addEventListener("keyup", handleKeyup, false);
    document.addEventListener("mouseup", handleOutsideClick);
    return () => {
      window.removeEventListener("keydown", handleKeydown);
      window.removeEventListener("keyup", handleKeyup);
      document.removeEventListener("mouseup", handleOutsideClick);
    };
  }, []);
  // 페이지 이동 감지
  useEffect(() => {
    handleClose();
  }, [pathname]);
  // 팝업 활성화 감지
  useEffect(() => {
    setKeyword("");
    setActiveEl(0);
  }, [isSearchActive]);
  // active 링크가 targetElement보다 스크롤이 아래에 있을 때
  useEffect(() => {
    if (parentRef.current && activeRef.current) {
      const parent = parentRef.current.getBoundingClientRect();
      const parentBottom = parent.top + parent.height;
      const active = activeRef.current.getBoundingClientRect();
      const activeBottom = active.top + active.height;

      if (activeBottom - parentBottom > 0) {
        parentRef.current.scrollTop =
          parentRef.current.scrollTop + (activeBottom - parentBottom);
      } else if (parent.top - active.top > 0) {
        parentRef.current.scrollTop =
          parentRef.current.scrollTop - (parent.top - active.top);
      }
    }
  }, [activeEl]);

  return (
    <AnimatePresence>
      {isSearchActive && (
        <Motion
          type="zoomIn"
          className="w-full h-full fixed left-0 top-0 z-40 pt-16 lg:pt-24 tlg:px-4 flex flex-col items-center backdrop-blur text-theme-2 dark:text-theme-w"
        >
          <div
            ref={outsideRef}
            className="w-full lg:w-180 relative rounded-lg drop-shadow-default dark:drop-shadow-dark bg-theme-w dark:bg-theme-d-2"
          >
            <div className="w-full flex flex-col">
              <div className="w-full h-14 tlg:h-12 px-14 relative flex justify-center items-center border-b border-theme-b dark:border-theme-d-6">
                <i className="tlg:text-sm absolute left-5 top-1/2 -translate-y-1/2 fa-solid fa-magnifying-glass"></i>
                <input
                  onChange={handleSearch}
                  type="text"
                  placeholder="폰트 검색하기..."
                  autoFocus
                  className="w-full h-full leading-none placeholder-theme-5 dark:placeholder-theme-d-c bg-transparent"
                />
                <button
                  onClick={handleClose}
                  className="w-8 h-8 absolute right-3 top-1/2 -translate-y-1/2 rounded-full hover:bg-theme-e hover:dark:bg-theme-d-3"
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>
                <div className="w-[calc(100%-0.25rem)] h-6 absolute z-10 left-0 -bottom-px translate-y-full bg-linear-to-b from-theme-w dark:from-theme-d-2"></div>
              </div>
              <div
                ref={parentRef}
                className="custom-sm-scrollbar w-full min-h-30 lg:min-h-37.5 max-theme-h-125 relative overflow-auto"
              >
                {isLoading || isRefetching ? (
                  <div className="w-full h-full absolute left-0 top-0 flex justify-center items-center">
                    <span className="loader w-9 h-9 border-2 border-theme-h-e dark:border-theme-d-9 border-b-theme-h-1 dark:border-b-theme-f-8"></span>
                  </div>
                ) : !data ? (
                  <div className="w-full h-full absolute left-0 top-0 flex justify-center items-center tlg:text-sm text-theme-5 dark:text-theme-d-c">
                    <span className="text-theme-2 dark:text-theme-w font-medium mr-2">
                      영문/한글 폰트 이름,
                    </span>{" "}
                    또는{" "}
                    <span className="text-theme-2 dark:text-theme-w font-medium ml-2">
                      회사 이름
                    </span>
                    을 검색해 주세요.
                  </div>
                ) : data.length === 0 ? (
                  <div className="w-full h-full absolute left-0 top-0 flex justify-center items-center tlg:text-sm text-theme-5 dark:text-theme-d-c">
                    &quot;
                    <span className="text-theme-2 dark:text-theme-w font-medium">
                      {keyword}
                    </span>
                    &quot; 에 대한 검색 결과가 없습니다.
                  </div>
                ) : (
                  <div className="w-full p-6">
                    <div className="text-lg mb-4 font-bold">검색 결과</div>
                    {data?.map(
                      (
                        font: {
                          code: number;
                          name: string;
                          source: string;
                          font_family: string;
                        },
                        idx: number,
                      ) => {
                        return (
                          <Link
                            aria-label="search-result-link"
                            onMouseOver={() => handleLinkMouseOver(idx)}
                            id={activeEl === idx ? "active" : ""}
                            ref={activeEl === idx ? activeRef : null}
                            href={`/post/${font.font_family.replaceAll(
                              " ",
                              "+",
                            )}`}
                            key={font.code}
                            onMouseDown={(e) => onMouseDown(e, 0.95, true)}
                            onMouseUp={onMouseUp}
                            onMouseOut={onMouseOut}
                            className="px-4 mt-2.5 first:mt-0 w-full h-12 lg:h-16 gap-3 relative flex items-center rounded-lg bg-theme-f dark:bg-theme-d-3 cursor-pointer"
                          >
                            <div className="when-active-1 w-6 h-6 rounded-md flex justify-center items-center bg-theme-e dark:bg-theme-d-4">
                              <i className="when-active-2 text-sm fa-solid fa-hashtag"></i>
                            </div>
                            <div className="when-active-3 font-medium">
                              {font.name}
                            </div>
                            <div className="when-active-4 text-sm text-theme-5 dark:text-theme-d-c font-normal tlg:hidden">
                              {font.font_family}
                            </div>
                            <div className="when-active-5 text-sm text-theme-5 dark:text-theme-d-c font-normal tlg:hidden">
                              {font.source}
                            </div>
                            <i className="when-active-6 text-sm absolute right-4 fa-solid fa-angle-right"></i>
                          </Link>
                        );
                      },
                    )}
                  </div>
                )}
              </div>
              <div className="w-full h-12 lg:h-14 text-xs relative flex justify-end items-center px-6 border-t text-theme-9 dark:text-theme-d-9 border-theme-b dark:border-theme-d-6">
                © 2023 - {new Date().getFullYear()}. 태돈, all rights reserved.
                <div className="w-[calc(100%-0.25rem)] h-6 absolute z-10 left-0 -top-px -translate-y-full bg-linear-to-t from-theme-w dark:from-theme-d-2"></div>
              </div>
            </div>
          </div>
        </Motion>
      )}
    </AnimatePresence>
  );
}
