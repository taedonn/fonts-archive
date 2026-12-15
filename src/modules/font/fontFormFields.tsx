"use client";

import TextArea from "@/modules/textArea";
import TextInput from "@/modules/textInput";
import { useEffect, useRef, useState } from "react";

/**
 * =====================================================================
 *  타입 선언부
 * =====================================================================
 */
export type TFieldKey =
  | "name"
  | "lang"
  | "date"
  | "font_family"
  | "font_type"
  | "font_weight"
  | "source"
  | "source_link"
  | "download_link"
  | "cdn_css"
  | "cdn_link"
  | "cdn_import"
  | "cdn_font_face"
  | "cdn_url"
  | "license"
  | "license_text";

export interface IFontField {
  key: TFieldKey; // adminAddFont / adminEditFont 에 전달하는 키
  id: string; // 입력 요소 id
  label: string;
  placeholder: string;
  error: string; // 빈 값일 때 노출할 문구
  multiline?: boolean; // 여러 줄 입력 여부
  hint?: string; // 라벨 옆에 보여줄 입력 가능 값 안내
  example?: string; // 라벨 옆 "예시 복사하기" 로 복사할 값
}

/**
 * =====================================================================
 *  상수 선언부
 * =====================================================================
 */
const FONT_FACE_EXAMPLE = `@font-face {
    font-family: 'Nanum Square';
    font-weight: normal;
    font-style: normal;
    font-display: swap;
    src: url('https://cdn.jsdelivr.net/gh/fonts-archive/NanumSquare/NanumSquare.woff2') format('woff2'),
            url('https://cdn.jsdelivr.net/gh/fonts-archive/NanumSquare/NanumSquare.woff') format('woff'),
            url('https://cdn.jsdelivr.net/gh/fonts-archive/NanumSquare/NanumSquare.otf') format('opentype'),
            url('https://cdn.jsdelivr.net/gh/fonts-archive/NanumSquare/NanumSquare.ttf') format('truetype');
}`;

const LICENSE_TEXT_PLACEHOLDER = `네이버에서 제작한 나눔 글꼴과 마루 부리 글꼴, 클로바 나눔손글씨(이하 네이버 글꼴)의 지적 재산권은 네이버와 네이버 문화재단에 있습니다.
네이버 글꼴은 개인 및 기업 사용자를 포함한 모든 사용자에게 무료로 제공되며 글꼴 자체를 유료로 판매하는 것을 제외한 상업적인 사용이 가능합니다.

네이버 글꼴은 본 저작권 안내와 라이선스 전문을 포함해서 다른 소프트웨어와 번들하거나 재배포 또는 판매가 가능하고 자유롭게 수정, 재배포하실 수 있습니다.
네이버 글꼴 라이선스 전문을 포함하기 어려울 경우 출처 표기를 권장합니다. 예) 이 페이지에는 네이버에서 제공한 나눔 고딕 글꼴이 적용되어 있습니다.`;

const LINK_EXAMPLE =
  '<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/fonts-archive/NanumSquare/NanumSquare.css" type="text/css"/>';

// 입력 항목 (화면 노출 순서 = tabindex 순서)
export const FONT_FIELDS: IFontField[] = [
  {
    key: "name",
    id: "font-name",
    label: "폰트 이름",
    placeholder: "나눔 스퀘어",
    error: "폰트명을 올바르게 입력해 주세요.",
  },
  {
    key: "lang",
    id: "font-lang",
    label: "폰트 언어",
    hint: "[KR, EN]",
    placeholder: "KR",
    error: "폰트 언어를 올바르게 입력해 주세요.",
  },
  {
    key: "date",
    id: "font-date",
    label: "폰트 생성 날짜",
    placeholder: "99.01.01",
    error: "폰트 생성 날짜를 올바르게 입력해 주세요.",
  },
  {
    key: "font_family",
    id: "font-family",
    label: "폰트체",
    placeholder: "Nanum Square",
    error: "폰트체를 올바르게 입력해 주세요.",
  },
  {
    key: "font_type",
    id: "font-type",
    label: "폰트 형태",
    hint: "[Sans Serif, Serif, Hand Writing, Display, Pixel]",
    placeholder: "Sans Serif",
    error: "폰트 형태를 올바르게 입력해 주세요.",
  },
  {
    key: "font_weight",
    id: "font-weight",
    label: "폰트 두께",
    placeholder: "NNNYNNNNN",
    error: "폰트 두께를 올바르게 입력해 주세요.",
  },
  {
    key: "source",
    id: "font-source",
    label: "폰트 출처",
    placeholder: "네이버",
    error: "폰트 출처를 올바르게 입력해 주세요.",
  },
  {
    key: "source_link",
    id: "font-source-link",
    label: "폰트 출처 링크",
    placeholder: "https://hangeul.naver.com/font",
    error: "폰트 출처 링크를 올바르게 입력해 주세요.",
  },
  {
    key: "download_link",
    id: "font-download-link",
    label: "다운로드 링크",
    example:
      "https://github.com/fonts-archive/NanumSquare/archive/refs/heads/main.zip",
    placeholder:
      "https://github.com/fonts-archive/NanumSquare/archive/refs/heads/main.zip",
    error: "폰트 다운로드 링크를 올바르게 입력해 주세요.",
  },
  {
    key: "cdn_css",
    id: "font-cdn-css",
    label: "CSS 설정하기",
    example: "font-family: 'Nanum Square';",
    placeholder: "font-family: 'Nanum Square';",
    error: "폰트 CSS 설정을 올바르게 입력해 주세요.",
  },
  {
    key: "cdn_link",
    id: "font-cdn-link",
    label: "Link 방식",
    example: LINK_EXAMPLE,
    placeholder: LINK_EXAMPLE,
    error: "폰트 Link 설정을 올바르게 입력해 주세요.",
  },
  {
    key: "cdn_import",
    id: "font-cdn-import",
    label: "Import 방식",
    example:
      "@import url('https://cdn.jsdelivr.net/gh/fonts-archive/NanumSquare/NanumSquare.css');",
    placeholder:
      "@import url('https://cdn.jsdelivr.net/gh/fonts-archive/NanumSquare/NanumSquare.css');",
    error: "폰트 Import 설정을 올바르게 입력해 주세요.",
  },
  {
    key: "cdn_font_face",
    id: "font-cdn-font-face",
    label: "font-face 방식",
    multiline: true,
    example: FONT_FACE_EXAMPLE,
    placeholder: FONT_FACE_EXAMPLE,
    error: "폰트 font-face 설정을 올바르게 입력해 주세요.",
  },
  {
    key: "cdn_url",
    id: "font-cdn-url",
    label: "CDN 주소",
    example:
      "https://cdn.jsdelivr.net/gh/fonts-archive/NanumSquare/NanumSquare.css",
    placeholder:
      "https://cdn.jsdelivr.net/gh/fonts-archive/NanumSquare/NanumSquare.css",
    error: "CDN 주소를 올바르게 입력해 주세요.",
  },
  {
    key: "license",
    id: "font-license",
    label: "라이센스 사용 범위",
    placeholder: "HHHHHHNNN",
    error: "폰트 라이센스 사용 범위를 올바르게 입력해 주세요.",
  },
  {
    key: "license_text",
    id: "font-license-text",
    label: "라이센스 본문",
    multiline: true,
    placeholder: LICENSE_TEXT_PLACEHOLDER,
    error: "폰트 라이센스 본문을 올바르게 입력해 주세요.",
  },
];

/**
 * =====================================================================
 *  유틸 선언부
 * =====================================================================
 */
/**
 * 폼 안의 모든 폰트 입력값을 읽고, 비어 있는 첫 번째 항목을 반환
 */
export const readFontFields = (form: HTMLFormElement) => {
  const values = {} as Record<TFieldKey, string>;

  for (const field of FONT_FIELDS) {
    const input = form.elements.namedItem(field.id) as
      | HTMLInputElement
      | HTMLTextAreaElement
      | null;
    const value = input?.value ?? "";

    if (value.trim() === "") {
      return { values, empty: { field, input } };
    }

    values[field.key] = value;
  }

  return { values, empty: null };
};

interface IProps {
  alerts: Partial<Record<TFieldKey, string>>;
  onFieldChange: (key: TFieldKey) => void; // 입력값이 바뀌면 해당 항목의 경고를 지우기 위해 호출
  values?: Partial<Record<TFieldKey, string>>; // 수정 화면의 기본값
  tabIndexStart?: number; // 첫 번째 tabindex
  firstMarginTop?: number; // 첫 번째 항목의 위쪽 간격
}

export function FontFormFields({
  alerts,
  onFieldChange,
  values,
  tabIndexStart = 1,
  firstMarginTop,
}: IProps) {
  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  const copyTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [copiedKey, setCopiedKey] = useState<TFieldKey | null>(null);

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 예시 복사
   */
  const copyExample = async (
    key: TFieldKey,
    example: string,
  ): Promise<void> => {
    try {
      await navigator.clipboard.writeText(example);
    } catch {
      return;
    }

    setCopiedKey(key);
    clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopiedKey(null), 1000);
  };

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  // 언마운트 시 복사 표시 타이머 정리
  useEffect(() => {
    return () => clearTimeout(copyTimerRef.current);
  }, []);

  return (
    <>
      {FONT_FIELDS.map((field, i) => {
        const hasCustomLabel = !!field.example || !!field.hint;
        const commonProps = {
          onchange: () => onFieldChange(field.key),
          state: alerts[field.key] ?? "",
          stateMsg: [
            { state: "", msg: "" },
            { state: "empty", msg: field.error },
          ],
          value: values?.[field.key],
          id: field.id,
          tabindex: tabIndexStart + i,
          placeholder: field.placeholder,
          // 커스텀 라벨은 위에서 직접 그리고, 그 외에는 입력 컴포넌트 자체 라벨 사용
          ...(hasCustomLabel
            ? { isLabeled: false, marginTop: 0.5 }
            : {
                label: field.label,
                marginTop: i === 0 ? firstMarginTop : 2,
              }),
        };

        return (
          <div key={field.key} className="contents">
            {/* 값 안내 라벨 */}
            {field.hint && (
              <label
                htmlFor={field.id}
                className="mt-8 flex items-center font-medium"
              >
                <div className="mr-2">{field.label}</div>
                <div className="font-normal text-sm text-theme-h-1 dark:text-theme-f-8">
                  {field.hint}
                </div>
              </label>
            )}

            {/* 예시 복사 라벨 */}
            {field.example && (
              <label htmlFor={field.id} className="mt-8 flex items-center">
                <div className="mr-2 font-medium">{field.label}</div>
                <button
                  type="button"
                  id={`${field.id}-copy`}
                  onClick={() => copyExample(field.key, field.example!)}
                  className="flex items-center text-sm text-theme-h-1 dark:text-theme-f-8"
                >
                  <span className="hover:underline">예시 복사하기</span>
                  {copiedKey === field.key && (
                    <i className="ml-1 fa-solid fa-check"></i>
                  )}
                </button>
              </label>
            )}

            {field.multiline ? (
              <TextArea {...commonProps} />
            ) : (
              <TextInput {...commonProps} />
            )}
          </div>
        );
      })}
    </>
  );
}
