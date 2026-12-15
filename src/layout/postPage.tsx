"use client";

import { updateLikes } from "@/functions/fnApiUser";
import {
  getDeviceTypeClient,
  onMouseDown,
  onMouseOut,
  onMouseUp,
} from "@/libs/common";
import {
  FONT_DETAIL_PAGE_AD_MOBILE,
  FONT_DETAIL_PAGE_AD_PC,
  FONT_TYPE_LABELS,
} from "@/libs/constants";
import { ISearchFontDetailFonts } from "@/types/fontTypes";
import commUtil from "@/utils/commUtil";
import { Slider } from "@mui/material";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { throttle } from "lodash";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react";
import { ColorPicker, ColorService, useColor } from "react-color-palette";
import "react-color-palette/css";
import { useCookies } from "react-cookie";
import { searchFontsByGroup, updateView } from "../functions/fnApiFont";
import AdSense from "../modules/adSense";
import Button from "../modules/button";
import DummyText from "../modules/font/dummyText";
import SelectBox from "../modules/selectBox";
import Sidemenu from "../modules/sidemenu";
import Comments from "../modules/user/comments";
import { useAlert } from "./provider/alertProvider";

/**
 * =====================================================================
 *  타입 / 인터페이스 선언부
 * =====================================================================
 */
type TLicenseKey =
  | "license_print"
  | "license_web"
  | "license_video"
  | "license_package"
  | "license_embed"
  | "license_bici"
  | "license_ofl"
  | "license_purpose";

interface ITypography {
  fontSize: number;
  fontSizeUnit: string;
  lineHeight: number;
  lineHeightUnit: string;
  letterSpacing: number;
  letterSpacingUnit: string;
}

interface ILicenseSectionProps {
  font: ISearchFontDetailFonts;
  defaultOpen: boolean;
}

interface IProps {
  fonts: ISearchFontDetailFonts[];
}

/**
 * =====================================================================
 *  상수 선언부
 * =====================================================================
 */
// 컬러 테마별 기본 설정
const DEFAULT_THEME_COLORS = {
  dark: { text: "#FFFFFF", bg: "#2E3134" },
  light: { text: "#202124", bg: "#F2F1F6" },
};

// 타이포그래피 기본 설정
const DEFAULT_TYPOGRAPHY = {
  fontSize: 28,
  fontSizeUnit: "px",
  lineHeight: 1.5,
  lineHeightUnit: "em",
  letterSpacing: 0,
  letterSpacingUnit: "em",
};

// 행간 기본 설정
const DEFAULT_LINE_HEIGHT: Record<string, number> = {
  em: 1.5,
  px: 28,
  "%": 150,
};

// 웹폰트 유형
const WEB_FONT_TYPES = [
  { value: "CSS", label: "CSS", field: "cdn_css" },
  { value: "link", label: "<link/>", field: "cdn_link" },
  { value: "import", label: "@import", field: "cdn_import" },
  { value: "font-face", label: "@font-face", field: "cdn_font_face" },
] as const;

// 에디터 슬라이더
const EDITOR_SLIDER_FIELDS: {
  field: "fontSize" | "lineHeight" | "letterSpacing";
  title: string;
  selectValue: string;
  units: Record<string, { min: number; max: number; step: number }>;
}[] = [
  {
    field: "fontSize",
    title: "폰트 크기",
    selectValue: "font-size",
    units: {
      px: { min: 12, max: 64, step: 1 },
      pt: { min: 9, max: 48, step: 1 },
    },
  },
  {
    field: "lineHeight",
    title: "행간",
    selectValue: "line-height",
    units: {
      em: { min: 1, max: 3, step: 0.1 },
      px: { min: 12, max: 64, step: 1 },
      "%": { min: 50, max: 200, step: 10 },
    },
  },
  {
    field: "letterSpacing",
    title: "자간",
    selectValue: "letter-spacing",
    units: {
      em: { min: -1, max: 1, step: 0.1 },
      px: { min: -10, max: 10, step: 1 },
    },
  },
];

// 에디터 색상 선택기 정의
const EDITOR_COLOR_PICKERS = [
  { key: "text", label: "폰트색" },
  { key: "bg", label: "배경색" },
] as const;

// 에디터 폰트 굵기 정의 (font_weight 문자열의 인덱스 순서)
const EDITOR_FONT_WEIGHTS = [
  { label: "Thin 100", weight: "100" },
  { label: "ExtraLight 200", weight: "200" },
  { label: "Light 300", weight: "300" },
  { label: "Regular 400", weight: "400" },
  { label: "Medium 500", weight: "500" },
  { label: "SemiBold 600", weight: "600" },
  { label: "Bold 700", weight: "700" },
  { label: "Heavy 800", weight: "800" },
  { label: "Black 900", weight: "900" },
];

// 라이센스 표
const LICENSE_ROWS: {
  key: TLicenseKey;
  icon: string;
  label: string;
  allow: string;
  deny: string;
  hold?: string; // "H"(제한적 허용) 값을 가질 수 있는지
  hasHold: boolean; // "Y" 가 아니면 모두 불허로 표시할지 ("N" 만 불허로 표시하지 않음)
  strict: boolean;
}[] = [
  {
    key: "license_print",
    icon: "fa-solid fa-print",
    label: "인쇄물",
    allow: "브로슈어, 카탈로그, 전단지, 책, 신문 등 출판용 인쇄물",
    deny: "브로슈어, 포스터, 책, 잡지, 간판 등 출판용 인쇄물",
    hasHold: true,
    strict: false,
  },
  {
    key: "license_web",
    icon: "fa-solid fa-laptop",
    label: "웹 서비스",
    allow: "웹페이지, 광고 배너, 메일, E-브로슈어, 웹서버용 폰트 등",
    deny: "웹페이지, 광고 배너, 메일, E-브로슈어, 웹서버용 폰트 등",
    hasHold: true,
    strict: false,
  },
  {
    key: "license_video",
    icon: "fa-solid fa-film",
    label: "영상물",
    allow: "방송 및 영상물 자막, 영상 광고, 영화 오프닝/엔딩크레딧 자막 등",
    deny: "방송 및 영상물 자막, 영상 광고, 영화 오프닝/엔딩크레딧 자막 등",
    hasHold: true,
    strict: false,
  },
  {
    key: "license_package",
    icon: "fa-solid fa-cube",
    label: "포장지",
    allow: "판매용 상품의 패키지",
    deny: "판매용 상품의 패키지",
    hasHold: true,
    strict: false,
  },
  {
    key: "license_embed",
    icon: "fa-solid fa-code",
    label: "임베딩",
    allow: "웹사이트 및 프로그램 서버 내 폰트 탑재, E-book 제작",
    deny: "웹사이트 및 프로그램 서버 내 폰트 탑재, E-book 제작",
    hasHold: false,
    strict: true,
  },
  {
    key: "license_bici",
    icon: "fa-regular fa-building",
    label: "BI/CI",
    allow: "회사명, 브랜드명, 상품명, 로고, 마크, 슬로건, 캐치프레이즈",
    deny: "회사명, 브랜드명, 상품명, 로고, 마크, 슬로건, 캐치프레이즈",
    hasHold: true,
    strict: false,
  },
  {
    key: "license_ofl",
    icon: "fa-solid fa-lock-open",
    label: "OFL",
    allow:
      "폰트 파일의 수정, 편집 및 재배포 가능. 폰트 파일의 유료 판매는 금지",
    hold: "폰트 파일의 수정, 편집 및 유료 판매 금지",
    deny: "폰트 파일의 수정, 편집 재배포 및 유료 판매 금지",
    hasHold: true,
    strict: true,
  },
  {
    key: "license_purpose",
    icon: "fa-solid fa-user-check",
    label: "용도",
    allow: "개인적, 상업적 용도 모두 사용 가능",
    deny: "개인적 용도 사용 가능, 상업적 용도 사용 금지",
    hasHold: false,
    strict: true,
  },
];

/**
 * 웹 폰트 영역 컴포넌트
 */
function WebFontSection({ font }: { font: ISearchFontDetailFonts }) {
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
  const [selected, setSelected] = useState<string>("CSS");
  const [isCopied, setIsCopied] = useState(false);

  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const current =
    WEB_FONT_TYPES.find((type) => type.value === selected) ?? WEB_FONT_TYPES[0];
  const code = font[current.field];
  const isFontFace = current.value === "font-face";

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 웹폰트 코드 복사
   */
  const copyCode = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(code);
    } catch (error) {
      console.error("웹폰트 코드 복사에 실패했습니다.", error);
      return;
    }

    setIsCopied(true);
    clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setIsCopied(false), 1000);
  };

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  useEffect(() => {
    return () => clearTimeout(copyTimerRef.current);
  }, []);

  return (
    <div className="w-full max-w-232 flex flex-col mb-16 lg:mb-20">
      <h2 className="text-2xl font-medium mb-6">웹 폰트</h2>
      <div className="w-full mb-4 gap-2 flex flex-wrap items-center text-sm">
        {WEB_FONT_TYPES.map(({ value, label }) => (
          <div key={value} className="contents">
            <input
              onChange={() => setSelected(value)}
              type="radio"
              id={`cdn-${value}`}
              name="cdn"
              value={value}
              className="hidden"
              checked={selected === value}
            />
            <label
              htmlFor={`cdn-${value}`}
              onMouseDown={(e) => onMouseDown(e, 0.9, true)}
              onMouseUp={onMouseUp}
              onMouseOut={onMouseOut}
              className={`${
                selected === value
                  ? "bg-theme-h-1 dark:bg-theme-f-8 text-theme-w dark:text-theme-d-2"
                  : "bg-theme-f hover:bg-theme-e dark:bg-theme-d-3 dark:hover:bg-theme-d-4"
              } w-26 h-9 rounded-full flex justify-center items-center cursor-pointer`}
            >
              {label}
            </label>
          </div>
        ))}
      </div>
      <div className="w-full tlg:text-sm rounded-lg bg-theme-f dark:bg-theme-d-3">
        <div className="w-full relative pl-6 lg:pl-8 pr-15 lg:pr-16 overflow-hidden">
          <div
            className={`${
              isFontFace
                ? "h-auto py-5.5 overflow-auto whitespace-nowrap"
                : "h-16 overflow-x-auto"
            } no-scrollbar w-full flex items-center`}
          >
            <pre
              style={isFontFace ? { tabSize: 8 } : undefined}
              className="font-sans"
            >
              {code}
            </pre>
          </div>
          <div
            className={`${
              isFontFace ? "top-8" : "top-1/2 rounded-md"
            } w-7 h-7 lg:w-8 lg:h-8 absolute z-10 right-4 -translate-y-1/2 cursor-pointer`}
          >
            <button
              type="button"
              onClick={copyCode}
              aria-label="웹폰트 코드 복사"
              className={`${
                isCopied
                  ? "bg-theme-h-1/20 dark:bg-theme-f-8/20"
                  : "hover:bg-theme-h-1/20 hover:dark:bg-theme-f-8/20"
              } w-full h-full flex justify-center items-center rounded-md text-theme-h-1 dark:text-theme-f-8`}
            >
              <i
                className={`${
                  isCopied ? "bi-check-lg" : "bi-clipboard"
                } text-base bi`}
              ></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * 라이센스 영역 컴포넌트
 */
function LicenseSection({ font, defaultOpen }: ILicenseSectionProps) {
  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="w-full flex flex-col gap-4 items-start lg:items-stretch">
      <div className="w-full max-w-232 rounded-lg bg-theme-f dark:bg-theme-d-3">
        <div className="w-full p-6 tlg:px-0 pb-3 flex flex-col gap-4 text-sm">
          <div className="w-full flex items-center font-medium">
            <div className="w-28 lg:w-32 shrink-0 text-center">카테고리</div>
            <div className="w-full">사용 범위</div>
            <div className="w-28 shrink-0 text-center">허용 여부</div>
          </div>
          <div className="w-full">
            {LICENSE_ROWS.map((row) => {
              const value = font[row.key];
              const isAllowed = value === "Y";
              const isHold = value === "H" && row.hasHold;
              const isDenied =
                !isAllowed && !isHold && (value === "N" || row.strict);
              const showHoldText = value === "H" && row.hold;
              const isStruck = !isAllowed && !showHoldText;

              return (
                <div
                  key={row.key}
                  className="w-full h-18 flex items-center border-b border-theme-d dark:border-theme-d-6"
                >
                  <div className="w-28 lg:w-32 shrink-0 flex flex-col justify-center items-center">
                    <i className={`${row.icon} text-lg mb-1`}></i>
                    <div>{row.label}</div>
                  </div>
                  <div className="w-full">
                    <span
                      className={`${
                        isStruck ? "text-theme-h-r line-through" : ""
                      } ellipsed-text`}
                    >
                      {isAllowed
                        ? row.allow
                        : showHoldText
                          ? row.hold
                          : row.deny}
                    </span>
                  </div>
                  <div className="w-28 shrink-0 flex justify-center">
                    {isAllowed && (
                      <i className="text-sm fa-regular fa-circle"></i>
                    )}
                    {isHold && (
                      <i className="text-lg text-theme-h-r fa-solid fa-not-equal"></i>
                    )}
                    {isDenied && (
                      <i className="text-lg text-theme-h-r fa-solid fa-xmark"></i>
                    )}
                  </div>
                </div>
              );
            })}
            <div className="w-full h-18 flex items-center">
              <div className="w-28 lg:w-32 shrink-0 flex flex-col justify-center items-center">
                <i className="text-lg mb-1 fa-solid fa-share-nodes"></i>
                <div>출처</div>
              </div>
              <div className="w-full">출처 표시</div>
              <div className="w-28 shrink-0 flex justify-center">
                {font.license_source === "Y" ? (
                  <i className="text-sm fa-regular fa-circle"></i>
                ) : (
                  <span>권장</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="w-full max-w-232 flex flex-col rounded-lg overflow-hidden bg-theme-f dark:bg-theme-d-3">
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((prev) => !prev)}
          className="w-full text-base lg:text-lg py-6 lg:py-8 p-8 flex justify-between items-center font-medium rounded-lg cursor-pointer hover:bg-theme-e dark:hover:bg-theme-d-4"
        >
          <div className="flex gap-2 selection:bg-transparent">
            라이센스 본문
            <span className="text-theme-h-1 dark:text-theme-f-8">
              {isOpen ? "[접기]" : "[펼치기]"}
            </span>
          </div>
          <i
            className={`${
              isOpen ? "rotate-180" : ""
            } fa-solid fa-angle-down duration-200`}
          ></i>
        </button>
        <div className={`${isOpen ? "h-fit" : "h-0"} w-full overflow-hidden`}>
          <div className="w-full p-8 pt-4">
            <pre className="w-full text-sm font-sans leading-loose whitespace-pre-wrap">
              {font.license}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * 메인 컴포넌트
 */
export default function PostPage({ fonts }: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  // 폰트
  const font = fonts[0];
  const fontFamily = `"${font.font_family}"`;
  // 경로
  const pathname = usePathname();
  // 유저
  const { data } = useSession();
  const user = data?.user as ISessionUser;
  // 알럿
  const { showLoginAlert, hideLoginAlert } = useAlert();
  // 쿼리
  const queryClient = useQueryClient();
  // 컬러
  const [cookies] = useCookies(["theme"]);
  const theme = cookies.theme === "dark" ? "dark" : "light";
  const themeColors = DEFAULT_THEME_COLORS[theme];
  const [textColor, setTextColor] = useColor(themeColors.text);
  const [bgColor, setBgColor] = useColor(themeColors.bg);

  /**
   * 좋아요 상태 계산
   */
  const getLikeState = (
    font: ISearchFontDetailFonts,
    userId: ISessionUser["id"] | undefined,
  ) => ({
    liked:
      userId != null &&
      font.liked_user.some((obj: ILike) => obj.user_id === userId),
    num: font.liked_user.length,
  });

  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  // 기기 (모바일은 메뉴를 접은 상태로 시작)
  const [isMobile] = useState(() => {
    const deviceType = getDeviceTypeClient();
    return !!deviceType && ["IOS", "AOS"].includes(deviceType);
  });
  const [expand, setExpand] = useState(!isMobile);
  const [text, setText] = useState("");
  const [typography, setTypography] = useState(DEFAULT_TYPOGRAPHY);
  const [openPickers, setOpenPickers] = useState({ text: false, bg: false });
  // 좋아요 (font 또는 유저가 바뀌면 서버 값으로 다시 맞춤)
  const userId = user?.id;
  const [like, setLike] = useState(() => getLikeState(font, userId));
  const [likeSource, setLikeSource] = useState({ font, userId });
  const [isLikePending, startLikeTransition] = useTransition();

  /**
   * =====================================================================
   *  useMemo 선언부
   * =====================================================================
   */
  // 랜덤 넘버
  const randomNum = useMemo(() => Math.floor(Math.random() * 19), [pathname]);
  // 댓글 목록 (Comments 가 참조 변경을 감지하므로 반드시 메모이제이션)
  const fontComments = useMemo(
    () => font.comments.filter((comment) => comment.is_deleted === false),
    [font],
  );

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  if (likeSource.font !== font || likeSource.userId !== userId) {
    setLikeSource({ font, userId });
    setLike(getLikeState(font, userId));
  }

  /**
   * 필터 초기화 버튼 활성화 여부
   */
  const enableReset =
    text !== "" ||
    (Object.keys(DEFAULT_TYPOGRAPHY) as (keyof ITypography)[]).some(
      (key) => typography[key] !== DEFAULT_TYPOGRAPHY[key],
    ) ||
    textColor.hex !== themeColors.text ||
    bgColor.hex !== themeColors.bg;

  /**
   * 미리보기 폰트 크기 (px)
   */
  const previewFontSize =
    typography.fontSizeUnit === "px"
      ? typography.fontSize
      : (typography.fontSize * 4) / 3;

  /**
   * 색상 초기화
   */
  const resetColor = (nextTheme: "dark" | "light"): void => {
    setTextColor(
      ColorService.convert("hex", DEFAULT_THEME_COLORS[nextTheme].text),
    );
    setBgColor(ColorService.convert("hex", DEFAULT_THEME_COLORS[nextTheme].bg));
  };

  /**
   * 로그인 중이 아닐 때 좋아요 클릭 방지
   */
  const handleLikeClick = (e: React.MouseEvent<HTMLInputElement>): void => {
    if (!user) {
      showLoginAlert();
      e.preventDefault();
    }
  };

  /**
   * 좋아요 변경
   */
  const handleLikeChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    if (!user || isLikePending) return;

    const previous = like;
    const checked = e.target.checked;

    setLike({ ...previous, liked: checked });

    startLikeTransition(async () => {
      try {
        const res = await updateLikes({
          code: String(font.code),
          id: String(user.id),
          email: user.email,
          provider: user.provider,
        });

        if (res.ok) {
          await queryClient.invalidateQueries({
            queryKey: ["searchFonts"],
            type: "all",
          });
          setLike({ liked: checked, num: res.num });
        } else {
          setLike(previous);
        }
      } catch (err) {
        console.error(err);
        setLike(previous);
      }
    });
  };

  /**
   * 단위 변경 (단위에 맞춰 값도 변환 / 초기화)
   */
  const handleUnitChange = (
    field: "fontSize" | "lineHeight" | "letterSpacing",
    unit: string,
  ): void => {
    setTypography((prev) => {
      switch (field) {
        case "fontSize":
          return {
            ...prev,
            fontSizeUnit: unit,
            fontSize: Math.round(
              unit === "pt" ? prev.fontSize * 0.75 : (prev.fontSize * 4) / 3,
            ),
          };
        case "lineHeight":
          return {
            ...prev,
            lineHeightUnit: unit,
            lineHeight: DEFAULT_LINE_HEIGHT[unit],
          };
        case "letterSpacing":
          return { ...prev, letterSpacingUnit: unit, letterSpacing: 0 };
      }
    });
  };

  /**
   * 사이드 메뉴 필터 초기화
   */
  const handleReset = (): void => {
    setText("");
    setTypography(DEFAULT_TYPOGRAPHY);
    setOpenPickers({ text: false, bg: false });
    resetColor(theme);
  };

  /**
   * 스크롤 시 로그인 알럿 숨김 (항상 최신 hideLoginAlert 참조)
   */
  const onScroll = useEffectEvent((): void => hideLoginAlert());

  /**
   * =====================================================================
   *  useQuery 선언부
   * =====================================================================
   */
  // 같은 제작사의 다른 폰트
  const { data: groupedFonts } = useQuery({
    queryKey: ["searchFontsByGroup", font.name, font.source],
    queryFn: async () => {
      try {
        const res = await searchFontsByGroup({
          name: font.name,
          source: font.source,
        });
        if (res.ok) return res.fonts;
      } catch {}
      return [];
    },
    refetchOnWindowFocus: false,
  });

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  // 조회수 업데이트
  useEffect(() => {
    const hostname = window.location.hostname;
    if (hostname === "localhost" || hostname === "127.0.0.1") return;

    updateView({ code: font.code });
  }, [font.code]);

  // 스크롤 제어
  useEffect(() => {
    const throttledScroll = throttle(onScroll, 500);

    window.addEventListener("scroll", throttledScroll);
    return () => {
      window.removeEventListener("scroll", throttledScroll);
      throttledScroll.cancel();
    };
  }, []);

  // 컬러 테마 변경 시 색상 초기화
  useEffect(() => {
    resetColor(theme);
  }, [theme]);

  // 텍스트에리어 높이 변경
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.style.height = "0px";
    textarea.style.height = `${textarea.scrollHeight}px`;
  }, [text]);

  const pickers = {
    text: { color: textColor, onChange: setTextColor },
    bg: { color: bgColor, onChange: setBgColor },
  };
  const fontInfos = [
    {
      label: "형태",
      value: FONT_TYPE_LABELS[font.font_type] ?? "픽셀체",
    },
    { label: "조회수", value: commUtil.changeNumberUnit(font.view) },
    { label: "좋아요 수", value: commUtil.changeNumberUnit(like.num) },
  ];

  return (
    <>
      {/* 메인 */}
      <div className="w-full flex">
        <Sidemenu
          expand={expand}
          handleExpand={(e) => setExpand(e.target.checked)}
          enableReset={enableReset}
          handleReset={handleReset}
        >
          <div className="text-theme-2 dark:text-theme-w">
            <h2 className="font-bold mb-4">폰트 미리보기</h2>
            <textarea
              id="text-p"
              className="custom-sm-scrollbar resize-none w-full h-36 px-3.5 py-3 rounded-lg border-2 border-transparent focus:border-theme-h-1 focus:dark:border-theme-f-8 dark:text-theme-w bg-theme-h-e dark:bg-theme-d-4 placeholder-theme-5 dark:placeholder-theme-d-c"
              placeholder="원하는 문구를 적어보세요."
              onChange={(e) => setText(e.target.value)}
              value={text}
            ></textarea>
            <div className="w-full mt-3 flex flex-col gap-5">
              {EDITOR_SLIDER_FIELDS.map(
                ({ field, title, selectValue, units }) => {
                  const unit = typography[`${field}Unit` as const];
                  const range = units[unit];

                  return (
                    <div key={field} className="w-full">
                      <div className="w-full flex items-center mb-1">
                        <SelectBox
                          height={3.5}
                          title={title}
                          icon="none"
                          value={selectValue}
                          select={unit}
                          options={Object.keys(units).map((u) => ({
                            value: u,
                            name: u,
                          }))}
                          optionChange={(e) =>
                            handleUnitChange(field, e.target.value)
                          }
                        />
                      </div>
                      <div className="w-full px-4 flex gap-2 items-center">
                        <div className="text-center text-sm">
                          {range.min}
                          {unit}
                        </div>
                        <Slider
                          className="font-size-slider"
                          aria-label={`${selectValue}-slider`}
                          valueLabelDisplay="auto"
                          valueLabelFormat={typography[field] + unit}
                          onChange={(_, v) =>
                            setTypography((prev) => ({
                              ...prev,
                              [field]: Number(v),
                            }))
                          }
                          value={typography[field]}
                          step={range.step}
                          min={range.min}
                          max={range.max}
                        />
                        <div className="text-center text-sm">
                          {range.max}
                          {unit}
                        </div>
                      </div>
                    </div>
                  );
                },
              )}
            </div>
            {EDITOR_COLOR_PICKERS.map(({ key, label }, i) => (
              <div key={key} className={`${i === 0 ? "mt-5" : "mt-3"} w-full`}>
                <button
                  type="button"
                  id={`rcp-${key}`}
                  aria-expanded={openPickers[key]}
                  onClick={() =>
                    setOpenPickers((prev) => ({ ...prev, [key]: !prev[key] }))
                  }
                  className={`${
                    openPickers[key]
                      ? "border-theme-h-1 dark:border-theme-f-8"
                      : "border-transparent hover:border-theme-e hover:dark:border-theme-d-4 hover:bg-theme-e hover:dark:bg-theme-d-4"
                  } w-full h-14 px-4 flex justify-between items-center rounded-lg cursor-pointer border-2`}
                >
                  <div className="font-medium selection:bg-transparent">
                    {label}
                    <span className="ml-1 font-medium text-theme-h-1 dark:text-theme-f-8">
                      {openPickers[key] ? "[접기]" : "[펼치기]"}
                    </span>
                  </div>
                  <i
                    className={`${
                      openPickers[key] ? "rotate-180" : ""
                    } duration-100 fa-solid fa-angle-down`}
                  ></i>
                </button>
                {openPickers[key] && (
                  <div className="color-picker w-full pt-3">
                    <ColorPicker
                      height={80}
                      color={pickers[key].color}
                      onChange={pickers[key].onChange}
                      hideInput={["hsv"]}
                    />
                  </div>
                )}
              </div>
            ))}
            <div className="w-full h-px mt-4 mb-8 bg-theme-b dark:bg-theme-d-6"></div>
            <h2 className="font-bold mb-4">제작사의 다른 폰트</h2>
            <div className="w-full text-sm">
              {groupedFonts && groupedFonts.length > 0 ? (
                <div className="flex flex-col pt-2">
                  {groupedFonts.map((groupFont) => (
                    <Link
                      key={groupFont.name}
                      href={`/post/${groupFont.font_family.replaceAll(" ", "+")}`}
                      className="w-full relative px-4 py-3 rounded-xl hover:font-bold hover:text-theme-h-1 hover:dark:text-theme-f-8 hover:bg-theme-e hover:dark:bg-theme-d-4"
                    >
                      {groupFont.name}
                    </Link>
                  ))}
                </div>
              ) : (
                <>제작사의 다른 폰트가 없습니다.</>
              )}
            </div>
          </div>
        </Sidemenu>
        <div
          className={`${
            expand ? "w-full lg:w-[calc(100%-320px)]" : "w-full"
          } relative mt-20 px-4 lg:px-8 text-theme-2 dark:text-theme-w`}
        >
          <link
            href={font.cdn_url}
            rel="stylesheet"
            type="text/css"
            itemProp="url"
          />
          <div className="w-full flex flex-col">
            <div className="mb-4 flex gap-4 items-center">
              <div
                style={{ fontFamily }}
                className="text-3xl lg:text-4xl font-medium"
              >
                {font.name}
              </div>
              <div className="group relative">
                {/* Comments 의 좋아요 label 이 이 id 를 참조합니다. */}
                <input
                  onClick={handleLikeClick}
                  onChange={handleLikeChange}
                  type="checkbox"
                  id={font.code.toString()}
                  className="hidden"
                  disabled={isLikePending}
                  checked={like.liked}
                />
                <label
                  htmlFor={font.code.toString()}
                  onMouseDown={(e) => onMouseDown(e, 0.85, true)}
                  onMouseUp={onMouseUp}
                  onMouseOut={onMouseOut}
                  className="block cursor-pointer"
                >
                  <i
                    className={`${
                      like.liked ? "text-theme-h-r bi-heart-fill" : "bi-heart"
                    } block text-xl bi`}
                  ></i>
                </label>
                <div
                  className={`${
                    isLikePending ? "group-hover:hidden" : "group-hover:block"
                  } w-max absolute z-10 left-1/2 top-8 px-3 py-1.5 text-[0.813rem] leading-none origin-top rounded hidden group-hover:animate-hover-delay bg-theme-5 dark:bg-theme-d-4 text-theme-w dark:text-theme-f-8 dark:drop-shadow-dark selection:bg-transparent`}
                >
                  {like.liked ? "좋아요 해제" : "좋아요"}
                </div>
              </div>
            </div>
            <div className="mb-4 flex flex-col lg:flex-row gap-2 lg:gap-4 lg:items-center">
              <div className="flex gap-2 tlg:text-sm">
                <span>제작</span>
                <Link
                  href={{ pathname: "/", query: { search: font.source } }}
                  className="relative group border-b border-theme-h-1 dark:border-theme-f-8 text-theme-h-1 dark:text-theme-f-8"
                >
                  {font.source}
                  <div className="w-max absolute z-10 left-1/2 top-8 px-3 py-1.5 text-[0.813rem] leading-none origin-top rounded hidden group-hover:block group-hover:animate-hover-delay bg-theme-5 dark:bg-theme-d-4 text-theme-w dark:text-theme-f-8 dark:drop-shadow-dark selection:bg-transparent">
                    제작사의 다른 폰트 보기
                  </div>
                </Link>
              </div>
              <div className="flex gap-3 lg:gap-4">
                {fontInfos.map(({ label, value }) => (
                  <div
                    key={label}
                    className={`${
                      font.lang === "KR" ? "" : "font-sans"
                    } tlg:text-sm`}
                  >
                    {label}
                    <span className="text-theme-5 dark:text-theme-d-c ml-2">
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Google AdSense */}
            <div className="w-max">
              <AdSense
                pc={FONT_DETAIL_PAGE_AD_PC}
                mobile={FONT_DETAIL_PAGE_AD_MOBILE}
                marginBottom={1}
              />
            </div>

            <div className="w-full h-px mb-4 bg-theme-b dark:bg-theme-d-6"></div>
          </div>
          <div className="flex gap-2 justify-start items-center mb-16 lg:mb-20">
            <div className="w-40">
              <Button>
                <Link
                  aria-label="source-link"
                  href={font.source_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-full flex gap-2.5 justify-center items-center"
                >
                  <i className="text-sm bi bi-send"></i>원 배포처 링크
                </Link>
              </Button>
            </div>
            {font.license_ofl !== "N" && (
              <div className="w-40">
                <Button color="light">
                  <Link
                    aria-label="github-source-link"
                    href={font.github_link}
                    className="w-full h-full flex gap-2.5 justify-center items-center"
                  >
                    <i className="bi bi-download"></i>
                    파일 다운로드
                  </Link>
                </Button>
              </div>
            )}
          </div>

          {/* 웹 폰트 */}
          {font.license_embed !== "N" && font.license_ofl !== "N" && (
            <WebFontSection font={font} />
          )}

          {/* 폰트 미리보기 */}
          <div className="w-full max-w-232 flex flex-col mb-16 lg:mb-20">
            <h2 className="text-2xl font-medium mb-6">폰트 미리보기</h2>
            <div className="w-full px-4 py-2 mb-4 border-b border-theme-b dark:border-theme-d-6">
              <textarea
                ref={textareaRef}
                onChange={(e) => setText(e.target.value)}
                value={text}
                placeholder="원하는 문구를 적어보세요."
                className="w-full h-6 resize-none placeholder-theme-5 dark:placeholder-theme-d-c bg-transparent"
              />
            </div>
            <div
              style={{ backgroundColor: bgColor.hex }}
              className="w-full rounded-lg overflow-hidden"
            >
              <div className="w-full p-6 lg:p-8 flex flex-col gap-6">
                {EDITOR_FONT_WEIGHTS.map(
                  ({ label, weight }, i) =>
                    font.font_weight[i] === "Y" && (
                      <div key={weight}>
                        <div style={{ color: textColor.hex }}>{label}</div>
                        <div className="w-full relative py-2">
                          <div
                            style={{
                              backgroundImage: `linear-gradient(to left, ${bgColor.hex} 25%, #FFFFFF00)`,
                            }}
                            className="w-44 h-full absolute -right-6 lg:-right-8 top-1/2 -translate-y-1/2"
                          ></div>
                          <pre
                            style={{
                              fontFamily,
                              fontSize: previewFontSize,
                              lineHeight:
                                typography.lineHeight +
                                typography.lineHeightUnit,
                              letterSpacing:
                                typography.letterSpacing +
                                typography.letterSpacingUnit,
                              fontWeight: weight,
                              color: textColor.hex,
                            }}
                            className="w-full"
                          >
                            <DummyText
                              lang={font.lang}
                              text={text}
                              num={randomNum}
                            />
                          </pre>
                        </div>
                      </div>
                    ),
                )}
              </div>
            </div>
          </div>

          {/* 라이센스 */}
          <div>
            <h2 className="text-2xl font-medium mb-6">라이센스 사용 범위</h2>
            <div className="mb-16 lg:mb-20">
              <LicenseSection font={font} defaultOpen={!isMobile} />

              {/* Google AdSense */}
              <div className="w-max">
                <AdSense
                  pc={FONT_DETAIL_PAGE_AD_PC}
                  mobile={FONT_DETAIL_PAGE_AD_MOBILE}
                  marginTop={1}
                />
              </div>
            </div>

            {/* 댓글 */}
            <Comments
              font={font}
              user={user}
              comment={fontComments}
              likedInput={like.liked}
              likedNum={like.num}
            />
          </div>
        </div>
      </div>
    </>
  );
}
