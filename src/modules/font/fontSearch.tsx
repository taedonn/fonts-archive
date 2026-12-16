"use client";

import { searchFontsByKeyword } from "@/functions/fnApiFont";
import { pressEvents } from "@/libs/common";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "motion/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import Motion from "../motion";

/**
 * =====================================================================
 *  인터페이스 선언부
 * =====================================================================
 */
interface IFontResult {
  code: number;
  name: string;
  source: string;
  font_family: string;
}

interface IProps {
  deviceType: TDeviceType;
  isSearchActive: boolean;
  handleOpen: () => void;
  handleClose: () => void;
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
  // 입력값 (즉시 반영) / 검색 키워드 (입력 후 DEBOUNCE 뒤 반영)
  const [input, setInput] = useState<string>("");
  const [keyword, setKeyword] = useState<string>("");
  // 활성화된 폰트 인덱스
  const [activeIdx, setActiveIdx] = useState<number>(0);
  // 이전 키워드 (키워드 변경 감지용)
  const [prevKeyword, setPrevKeyword] = useState<string>(keyword);

  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  const trimmedInput = input.trim();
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
  const { isLoading, isError, data } = useQuery({
    queryKey: ["searchFontsByKeyword", keyword],
    queryFn: async (): Promise<IFontResult[]> => {
      const res = await searchFontsByKeyword({ keyword });

      // 실패는 에러로 던져서 성공 결과처럼 캐시되지 않게 함
      if (!res.ok) throw new Error("폰트 검색에 실패했습니다.");

      return res.fonts || [];
    },
    enabled: keyword !== "",
    staleTime: 60 * 1000,
    retry: 1,
    refetchOnWindowFocus: false,
  });

  // 최신 값 유지 (키보드/외부 클릭 리스너를 한 번만 등록하기 위함)
  const latestRef = useRef({ data, activeIdx, onClose });

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  // 최신 값 동기화 (아래 리스너 이펙트보다 먼저 선언)
  useEffect(() => {
    latestRef.current = { data, activeIdx, onClose };
  });

  // 입력 디바운스: 입력이 멈춘 뒤 키워드 반영
  useEffect(() => {
    const timer = setTimeout(() => setKeyword(trimmedInput), 500);
    return () => clearTimeout(timer);
  }, [trimmedInput]);

  // 키보드 제어: 방향키 이동 / Enter 이동 / Esc 닫기
  useEffect(() => {
    const handleKeydown = (e: KeyboardEvent): void => {
      // 한글 입력(조합) 중 keydown이 두 번 실행되는 현상 방지
      if (e.isComposing) return;

      const { data, onClose } = latestRef.current;
      const total = data?.length ?? 0;

      switch (e.key) {
        case "Escape":
          onClose();
          break;
        case "ArrowUp":
          isArrowKeyDown.current = true;
          if (total > 0) setActiveIdx((idx) => (idx > 0 ? idx - 1 : total - 1));
          e.preventDefault();
          break;
        case "ArrowDown":
          isArrowKeyDown.current = true;
          if (total > 0) setActiveIdx((idx) => (idx < total - 1 ? idx + 1 : 0));
          e.preventDefault();
          break;
        case "Enter": {
          // 링크/버튼에 포커스가 있으면 해당 요소의 기본 동작에 맡김
          if (e.target instanceof HTMLElement && e.target.closest("a, button"))
            break;

          const font = data?.[latestRef.current.activeIdx];

          if (font) {
            router.push(
              `/post/${encodeURIComponent(font.font_family).replaceAll("%20", "+")}`,
            );
            onClose();
          }
          break;
        }
      }
    };

    const resetArrowKey = (): void => {
      isArrowKeyDown.current = false;
    };

    window.addEventListener("keydown", handleKeydown);
    window.addEventListener("keyup", resetArrowKey);
    // 키를 누른 채 창 포커스를 잃어도 상태가 남지 않도록 초기화
    window.addEventListener("blur", resetArrowKey);
    return () => {
      window.removeEventListener("keydown", handleKeydown);
      window.removeEventListener("keyup", resetArrowKey);
      window.removeEventListener("blur", resetArrowKey);
    };
  }, [router]);

  // 검색 영역 외 클릭 시 닫기
  useEffect(() => {
    const handlePointerDown = (e: PointerEvent): void => {
      if (
        outsideRef.current &&
        !outsideRef.current.contains(e.target as Node)
      ) {
        latestRef.current.onClose();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  // 방향키로 이동한 활성 항목이 목록 영역 밖에 있으면 보이는 위치까지 스크롤
  // (마우스 호버로 활성화될 때는 스크롤하지 않음: 가장자리 항목 호버 시 연쇄 스크롤 방지)
  useEffect(() => {
    if (isArrowKeyDown.current) {
      activeRef.current?.scrollIntoView({ block: "nearest" });
    }
  }, [activeIdx]);

  return (
    <div
      ref={outsideRef}
      role="dialog"
      aria-modal="true"
      aria-label="폰트 검색"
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
            aria-label="폰트 검색"
            autoFocus
            className="w-full h-full leading-none placeholder-theme-5 dark:placeholder-theme-d-c bg-transparent"
          />
          <button
            type="button"
            aria-label="닫기"
            onClick={onClose}
            className="w-8 h-8 absolute right-3 top-1/2 -translate-y-1/2 rounded-full hover:bg-theme-e hover:dark:bg-theme-d-3"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
          <div className="w-[calc(100%-0.25rem)] h-6 absolute z-10 left-0 -bottom-px translate-y-full bg-linear-to-b from-theme-w dark:from-theme-d-2"></div>
        </div>

        <div className="w-full min-h-30 lg:min-h-37.5 relative">
          {isLoading ? (
            <div className="w-full h-full absolute left-0 top-0 flex justify-center items-center">
              <span className="loader w-9 h-9 border-2 border-theme-h-e dark:border-theme-d-9 border-b-theme-h-1 dark:border-b-theme-f-8"></span>
            </div>
          ) : isError ? (
            <div className="w-full h-full absolute left-0 top-0 flex justify-center items-center tlg:text-sm text-theme-5 dark:text-theme-d-c">
              검색에 실패했습니다. 잠시 후 다시 시도해 주세요.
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
                    href={`/post/${encodeURIComponent(font.font_family).replaceAll("%20", "+")}`}
                    id={activeIdx === idx ? "active" : undefined}
                    ref={activeIdx === idx ? activeRef : null}
                    onClick={onClose}
                    onMouseOver={() => {
                      if (!isArrowKeyDown.current) setActiveIdx(idx);
                    }}
                    {...pressEvents()}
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
 * 메인 컴포넌트
 */
export default function FontSearch({
  deviceType,
  isSearchActive,
  handleOpen,
  handleClose,
}: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const pathname = usePathname();

  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  // 부모가 매 렌더링마다 새 함수를 넘겨도 effect가 재실행되지 않도록 최신 값만 참조
  const openRef = useRef<() => void>(handleOpen);
  const closeRef = useRef<() => void>(handleClose);
  // 이전 경로 (경로 변경 감지용)
  const prevPathnameRef = useRef<string>(pathname);

  // 참조가 고정된 닫기 함수 (SearchDialog에 전달)
  const close = useCallback((): void => {
    closeRef.current();
  }, []);

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  // 최신 콜백 동기화 (아래 이펙트들보다 먼저 선언)
  useEffect(() => {
    openRef.current = handleOpen;
    closeRef.current = handleClose;
  });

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
  }, [deviceType]);

  // 페이지 이동 시 닫기 (경로가 실제로 바뀐 경우에만, 최초 마운트에서는 실행하지 않음)
  useEffect(() => {
    if (prevPathnameRef.current === pathname) return;

    prevPathnameRef.current = pathname;
    closeRef.current();
  }, [pathname]);

  // 폰트 검색 팝업이 열려 있는 동안 body 스크롤 잠금
  useEffect(() => {
    if (!isSearchActive) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isSearchActive]);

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
