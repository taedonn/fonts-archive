"use client";

import Button from "@/modules/button";
import {
  FontFormFields,
  readFontFields,
  TFieldKey,
} from "@/modules/font/fontFormFields";
import Motion from "@/modules/motion";
import TextInput from "@/modules/textInput";
import { Switch } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { adminEditFont, adminSearchFonts } from "../../functions/fnApiAdmin";

/**
 * =====================================================================
 *  상수 선언부
 * =====================================================================
 */
// 검색어 디바운스 시간 (ms)
const SEARCH_DEBOUNCE_MS = 500;

/**
 * =====================================================================
 *  유틸 선언부
 * =====================================================================
 */
/**
 * 폰트 정보를 입력 폼의 기본값으로 변환
 */
const getFontValues = (
  font?: IFont | null,
): Partial<Record<TFieldKey, string>> => ({
  name: font?.name || "",
  lang: font?.lang || "",
  date: font?.date || "",
  font_family: font?.font_family || "",
  font_type: font?.font_type || "",
  font_weight: font?.font_weight || "",
  source: font?.source || "",
  source_link: font?.source_link || "",
  download_link: font?.github_link || "",
  cdn_css: font?.cdn_css || "",
  cdn_link: font?.cdn_link || "",
  cdn_import: font?.cdn_import || "",
  cdn_font_face: font?.cdn_font_face || "",
  cdn_url: font?.cdn_url || "",
  license: font
    ? font.license_print +
      font.license_web +
      font.license_video +
      font.license_package +
      font.license_embed +
      font.license_bici +
      font.license_ofl +
      font.license_purpose +
      font.license_source
    : "",
  license_text: font?.license || "",
});

/**
 * 폰트 검색 컴포넌트
 */
function FontSearch() {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const router = useRouter();

  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  const containerRef = useRef<HTMLDivElement>(null);
  const searchTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [keyword, setKeyword] = useState("");
  const [focus, setFocus] = useState(false);

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 검색어 변경 (디바운스)
   */
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const value = e.target.value;

    clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(
      () => setKeyword(value),
      SEARCH_DEBOUNCE_MS,
    );
  };

  /**
   * 검색 결과 선택
   */
  const handleSelect = (code: number): void => {
    if (!code) return;

    router.push(`/admin/font/edit?code=${code}`);
    setFocus(false);
  };

  /**
   * =====================================================================
   *  useQuery 선언부
   * =====================================================================
   */
  const { isLoading, isRefetching, data } = useQuery({
    queryKey: ["adminSearchFonts", keyword],
    queryFn: async () => {
      try {
        const res = await adminSearchFonts({ keyword });
        if (res.ok && res.fonts) return res.fonts;
      } catch {}

      return null;
    },
    refetchOnWindowFocus: false,
    enabled: focus,
  });

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  // 검색바 / 검색 결과 외 클릭 시 닫기
  useEffect(() => {
    if (!focus) return;

    const handleClickOutside = (e: MouseEvent): void => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setFocus(false);
      }
    };

    document.addEventListener("mouseup", handleClickOutside);
    return () => document.removeEventListener("mouseup", handleClickOutside);
  }, [focus]);

  // 언마운트 시 디바운스 타이머 정리
  useEffect(() => {
    return () => clearTimeout(searchTimerRef.current);
  }, []);

  return (
    <div ref={containerRef} className="w-full relative">
      <label htmlFor="search-font" className="block ml-px font-medium">
        폰트 검색
      </label>
      <input
        onChange={handleSearch}
        onFocus={() => setFocus(true)}
        autoComplete="off"
        type="text"
        id="search-font"
        tabIndex={1}
        placeholder="폰트명/회사명을 입력해 주세요..."
        className="w-full mt-2 px-3.5 py-3 rounded-lg border-2 placeholder-theme-5 dark:placeholder-theme-d-c border-theme-d dark:border-theme-d-4 focus:border-theme-h-1 focus:dark:border-theme-f-8 bg-theme-d dark:bg-theme-d-4"
      />
      <AnimatePresence>
        {focus && (
          <Motion className="custom-sm-scrollbar w-full h-44 py-2.5 overflow-y-auto absolute z-10 -bottom-1.5 translate-y-full rounded-lg text-sm drop-shadow-default dark:drop-shadow-dark bg-theme-d dark:bg-theme-d-4">
            {!isLoading &&
              !isRefetching &&
              data &&
              (data.length <= 0 ? (
                <div className="w-full absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                  <div className="text-center">폰트 검색 결과가 없습니다.</div>
                </div>
              ) : (
                data.map((font: IFont) => (
                  <button
                    key={font.code}
                    type="button"
                    onClick={() => handleSelect(font.code)}
                    className="group w-full h-9 px-3 flex items-center gap-3 text-left bg-transparent hover:bg-theme-h-1 hover:dark:bg-theme-f-8 hover:text-theme-w hover:dark:text-theme-d-2 cursor-pointer"
                  >
                    <div className="text-theme-5 dark:text-theme-d-c group-hover:text-theme-w group-hover:dark:text-theme-d-4">
                      {font.code}
                    </div>
                    <div className="font-medium shrink-0">{font.name}</div>
                    <div className="ellipsed-text text-theme-5 dark:text-theme-d-c group-hover:text-theme-w group-hover:dark:text-theme-d-4">
                      {font.source}
                    </div>
                  </button>
                ))
              ))}
          </Motion>
        )}
      </AnimatePresence>
    </div>
  );
}

interface IProps {
  font?: IFont | null;
}

export default function AdminFontEditPage({ font }: IProps) {
  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  const formRef = useRef<HTMLFormElement>(null);

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [showType, setShowType] = useState(font?.show_type || false);
  const [alerts, setAlerts] = useState<Partial<Record<TFieldKey, string>>>({});
  const [result, setResult] = useState<"" | "success" | "fail">("");
  // 다른 폰트를 선택하면 보임/숨김, 경고, 결과를 초기화
  const [prevCode, setPrevCode] = useState(font?.code);
  const [isPending, startTransition] = useTransition();

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  if (font?.code !== prevCode) {
    setPrevCode(font?.code);
    setShowType(font?.show_type || false);
    setAlerts({});
    setResult("");
  }

  /**
   * 폰트 수정
   */
  const handleEdit = (): void => {
    const form = formRef.current;

    if (!form || isPending) return;

    // 빈 값 체크 (화면 순서대로 첫 번째 빈 항목에서 중단)
    const { values, empty } = readFontFields(form);

    if (empty) {
      setAlerts((prev) => ({ ...prev, [empty.field.key]: "empty" }));
      empty.input?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    if (!font) return;

    startTransition(async () => {
      try {
        const res = await adminEditFont({
          id: String(font.code),
          ...values,
          show_type: showType,
        });

        setResult(res.ok ? "success" : "fail");
      } catch {
        setResult("fail");
      } finally {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  };

  return (
    <div className="w-full px-4 flex flex-col justify-center items-center text-theme-2 dark:text-theme-w">
      <div className="max-w-180 w-full flex flex-col justify-center items-start my-16 lg:my-24 mt-8 lg:mt-16">
        <h2 className="text-2xl font-bold mb-6">폰트 수정</h2>
        <div id="edit-btn-success" className="w-full">
          {result !== "" && (
            <div
              className={`${
                result === "success"
                  ? "border-theme-h-1 dark:border-theme-f-8 bg-theme-h-1/20 dark:bg-theme-f-8/20"
                  : "border-theme-h-r bg-theme-h-r/20"
              } w-full h-10 px-2.5 mb-3 flex justify-between items-center rounded-lg border-2 text-xs`}
            >
              <div className="flex items-center">
                <i
                  className={`${
                    result === "success"
                      ? "text-theme-h-1 dark:text-theme-f-8"
                      : "text-theme-h-r"
                  } text-sm fa-regular fa-bell`}
                ></i>
                <div className="ml-2">
                  {result === "success"
                    ? "폰트가 수정되었습니다."
                    : "폰트를 수정하는데 실패했습니다."}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setResult("")}
                aria-label="알림 닫기"
                className="flex justify-center items-center cursor-pointer"
              >
                <i className="text-sm fa-solid fa-xmark"></i>
              </button>
            </div>
          )}
        </div>
        <div className="w-full p-5 rounded-lg bg-theme-e dark:bg-theme-d-3 drop-shadow-default dark:drop-shadow-dark">
          <FontSearch />
          <div className="w-full h-px my-6 bg-theme-b dark:bg-theme-d-6"></div>
          {/* key 가 바뀌면 입력 컴포넌트가 새로 마운트되어 선택한 폰트의 값으로 채워짐 */}
          <form
            key={font?.code ?? "none"}
            ref={formRef}
            onSubmit={(e) => e.preventDefault()}
            className="flex flex-col"
          >
            <TextInput
              id="font-code"
              value={font ? String(font.code) : ""}
              tabindex={2}
              placeholder="폰트 번호"
              label="폰트 번호"
              disabled
            />
            <div className="mt-8 font-medium">폰트 보임/숨김</div>
            <div className="w-max h-12 rounded-lg mt-2 px-3.5 flex items-center text-sm bg-theme-d dark:bg-theme-d-4">
              <div className="mr-1.5">숨김</div>
              <Switch
                checked={showType}
                onChange={(_, checked) => setShowType(checked)}
                size="small"
              />
              <div
                className={`${showType ? "text-theme-h-1 dark:text-theme-f-8" : ""} ml-1.5`}
              >
                보임
              </div>
            </div>
            <FontFormFields
              alerts={alerts}
              onFieldChange={(key) =>
                setAlerts((prev) => ({ ...prev, [key]: "" }))
              }
              values={getFontValues(font)}
              tabIndexStart={3}
              firstMarginTop={2}
            />
          </form>
          <Button marginTop={1}>
            <button
              type="button"
              onClick={handleEdit}
              disabled={isPending}
              className="w-full h-full"
            >
              {isPending ? (
                <span className="loader border-2 border-theme-h-e dark:border-theme-d-6 border-b-theme-h-1 dark:border-b-theme-f-8 w-4 h-4"></span>
              ) : (
                "수정하기"
              )}
            </button>
          </Button>
        </div>
      </div>
    </div>
  );
}
