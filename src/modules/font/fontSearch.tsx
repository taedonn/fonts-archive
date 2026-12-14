"use client";

import { searchFontsByKeyword } from "@/functions/fnApiFont";
import { onMouseDown, onMouseOut, onMouseUp } from "@/libs/common";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "motion/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useCallback, useEffect, useRef, useState } from "react";
import Motion from "../motion";

interface IProps {
  deviceType: "WINDOWS" | "MAC" | "IOS" | "AOS" | null;
  isSearchActive: boolean;
  handleOpen: () => void;
  handleClose: () => void;
}

interface IFontResult {
  code: number;
  name: string;
  source: string;
  font_family: string;
}

/**
 * =====================================================================
 *  상수 선언부
 * =====================================================================
 */
/**
 * 폰트 상세 페이지 경로
 * @param {IFontResult} font
 * @returns {string}
 */
const getFontHref = (font: IFontResult): string => {
  return `/post/${font.font_family.replaceAll(" ", "+")}`;
};

/**
 * =====================================================================
 *  커스텀 훅 선언부
 * =====================================================================
 */
/**
 * 값 변경을 delay(ms) 만큼 늦춰서 반환 (디바운스)
 * @param {T} value
 * @param {number} delay
 * @returns {T}
 */
function useDebouncedValue<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

/**
 * 항상 최신 값을 가리키는 ref 반환
 * - props로 받은 콜백이 매 렌더링마다 바뀌어도 effect를 재실행하지 않기 위해 사용
 * @param {T} value
 * @returns {React.RefObject<T>}
 */
function useLatest<T>(value: T): React.RefObject<T> {
  const ref = useRef<T>(value);

  useEffect(() => {
    ref.current = value;
  });

  return ref;
}

/**
 * 검색 팝업 내용
 */
function SearchDialog({ onClose }: { onClose: () => void }) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const router = useRouter();

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  // 입력값 (즉시 반영) / 검색 키워드 (입력 후 500ms 뒤 반영)
  const [input, setInput] = useState<string>("");
  const keyword = useDebouncedValue(input.trim(), 500);
  // 활성화된 폰트 인덱스
  const [activeIdx, setActiveIdx] = useState<number>(0);
  // 이전 키워드 (키워드 변경 감지용)
  const [prevKeyword, setPrevKeyword] = useState<string>(keyword);

  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  const outsideRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLAnchorElement>(null);
  // 방향키 누름 여부 (스크롤로 인한 마우스오버가 활성 항목을 덮어쓰는 것 방지)
  const isArrowKeyDown = useRef<boolean>(false);

  // 키워드가 바뀌면 활성 항목 초기화
  if (prevKeyword !== keyword) {
    setPrevKeyword(keyword);
    setActiveIdx(0);
  }

  /**
   * =====================================================================
   *  useQuery 선언부
   * =====================================================================
   */
  const { isFetching, data } = useQuery({
    queryKey: ["searchFontsByKeyword", keyword],
    queryFn: async (): Promise<IFontResult[] | null> => {
      try {
        const res = await searchFontsByKeyword({ keyword });
        if (res.ok) return res.fonts || [];
      } catch {}

      return null;
    },
    enabled: keyword !== "",
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
  });

  // 검색 결과 수 (캐시된 결과를 불러와도 항상 정확)
  const total = data?.length ?? 0;

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  // 키보드 제어: 방향키 이동 / Enter 이동 / Esc 닫기
  useEffect(() => {
    const handleKeydown = (e: KeyboardEvent): void => {
      // 한글 입력(조합) 중 keydown이 두 번 실행되는 현상 방지
      if (e.isComposing) return;

      switch (e.key) {
        case "Escape":
          onClose();
          break;
        case "ArrowUp":
          isArrowKeyDown.current = true;
          setActiveIdx((idx) => (idx > 0 ? idx - 1 : idx));
          e.preventDefault();
          break;
        case "ArrowDown":
          isArrowKeyDown.current = true;
          setActiveIdx((idx) => (idx < total - 1 ? idx + 1 : 0));
          e.preventDefault();
          break;
        case "Enter": {
          const font = data?.[activeIdx];
          if (font) router.push(getFontHref(font));
          break;
        }
      }
    };

    const handleKeyup = (): void => {
      isArrowKeyDown.current = false;
    };

    window.addEventListener("keydown", handleKeydown);
    window.addEventListener("keyup", handleKeyup);
    return () => {
      window.removeEventListener("keydown", handleKeydown);
      window.removeEventListener("keyup", handleKeyup);
    };
  }, [data, total, activeIdx, onClose, router]);

  // 검색 영역 외 클릭 시 닫기
  useEffect(() => {
    const handlePointerDown = (e: PointerEvent): void => {
      if (
        outsideRef.current &&
        !outsideRef.current.contains(e.target as Node)
      ) {
        onClose();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [onClose]);

  // 활성 항목이 목록 영역 밖에 있으면 보이는 위치까지 스크롤
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest" });
  }, [activeIdx]);

  return (
    <div
      ref={outsideRef}
      className="w-full lg:w-180 relative rounded-lg drop-shadow-default dark:drop-shadow-dark bg-theme-w dark:bg-theme-d-2"
    >
      <div className="w-full flex flex-col">
        <div className="w-full h-14 tlg:h-12 px-14 relative flex justify-center items-center border-b border-theme-b dark:border-theme-d-6">
          <i className="tlg:text-sm absolute left-5 top-1/2 -translate-y-1/2 fa-solid fa-magnifying-glass"></i>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            type="text"
            placeholder="폰트 검색하기..."
            autoFocus
            className="w-full h-full leading-none placeholder-theme-5 dark:placeholder-theme-d-c bg-transparent"
          />
          <button
            onClick={onClose}
            className="w-8 h-8 absolute right-3 top-1/2 -translate-y-1/2 rounded-full hover:bg-theme-e hover:dark:bg-theme-d-3"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
          <div className="w-[calc(100%-0.25rem)] h-6 absolute z-10 left-0 -bottom-px translate-y-full bg-linear-to-b from-theme-w dark:from-theme-d-2"></div>
        </div>

        <div className="w-full min-h-30 lg:min-h-37.5 relative">
          {isFetching ? (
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
              <div className="custom-sm-scrollbar max-h-70 lg:max-h-90 overflow-y-auto">
                {data.map((font, idx) => (
                  <Link
                    key={font.code}
                    href={getFontHref(font)}
                    id={activeIdx === idx ? "active" : undefined}
                    ref={activeIdx === idx ? activeRef : null}
                    onMouseOver={() => {
                      if (!isArrowKeyDown.current) setActiveIdx(idx);
                    }}
                    onMouseDown={(e) => onMouseDown(e, 0.95, true)}
                    onMouseUp={onMouseUp}
                    onMouseOut={onMouseOut}
                    className="px-4 mt-2.5 first:mt-0 w-full h-12 lg:h-16 gap-3 relative flex items-center rounded-lg bg-theme-f dark:bg-theme-d-3 cursor-pointer"
                  >
                    <div className="when-active-1 w-6 h-6 rounded-md flex justify-center items-center bg-theme-e dark:bg-theme-d-4">
                      <i className="when-active-2 text-sm fa-solid fa-hashtag"></i>
                    </div>
                    <div className="when-active-3 font-medium">{font.name}</div>
                    <div className="when-active-4 text-sm text-theme-5 dark:text-theme-d-c font-normal tlg:hidden">
                      {font.font_family}
                    </div>
                    <div className="when-active-5 text-sm text-theme-5 dark:text-theme-d-c font-normal tlg:hidden">
                      {font.source}
                    </div>
                    <i className="when-active-6 text-sm absolute right-4 fa-solid fa-angle-right"></i>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="w-full h-12 lg:h-14 text-xs relative flex justify-end items-center px-6 border-t text-theme-9 dark:text-theme-d-9 border-theme-b dark:border-theme-d-6">
          © 2023 - {new Date().getFullYear()}. 태돈, all rights reserved.
          <div className="w-[calc(100%-0.25rem)] h-6 absolute z-10 left-0 -top-px -translate-y-full bg-linear-to-t from-theme-w dark:from-theme-d-2"></div>
        </div>
      </div>
    </div>
  );
}

/**
 * 검색 팝업 컴포넌트
 */
export default function FontSearch(props: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const { deviceType, isSearchActive, handleOpen, handleClose } = props;
  const pathname = usePathname();
  // 부모가 매 렌더링마다 새 함수를 넘겨도 effect가 재실행되지 않도록 최신 값만 참조
  const openRef = useLatest(handleOpen);
  const closeRef = useLatest(handleClose);
  const close = useCallback(() => closeRef.current(), [closeRef]);

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  // 단축키로 검색 팝업 열기: Mac은 Cmd + K, 그 외는 Ctrl + K
  useEffect(() => {
    const handleKeydown = (e: KeyboardEvent): void => {
      // 한글 입력(조합) 중 keydown이 두 번 실행되는 현상 방지
      if (e.isComposing) return;

      const isModifierDown = deviceType === "MAC" ? e.metaKey : e.ctrlKey;
      // e.code는 한/영 전환과 상관없이 물리 키 기준
      if (isModifierDown && e.code === "KeyK") {
        e.preventDefault();
        openRef.current();
      }
    };

    window.addEventListener("keydown", handleKeydown);
    return () => window.removeEventListener("keydown", handleKeydown);
  }, [deviceType, openRef]);

  // 페이지 이동 시 닫기
  useEffect(() => {
    closeRef.current();
  }, [pathname, closeRef]);

  return (
    <AnimatePresence>
      {isSearchActive && (
        <Motion
          type="zoomIn"
          className="w-full h-full fixed left-0 top-0 z-40 pt-16 lg:pt-24 tlg:px-4 flex flex-col items-center backdrop-blur text-theme-2 dark:text-theme-w"
        >
          <SearchDialog onClose={close} />
        </Motion>
      )}
    </AnimatePresence>
  );
}
