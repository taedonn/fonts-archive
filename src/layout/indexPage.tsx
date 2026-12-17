"use client";

import { sideMenuPressEvents } from "@/libs/common";
import commUtil from "@/utils/commUtil";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useCookies } from "react-cookie";
import FontBox from "../modules/font/fontBox";
import SelectBox from "../modules/selectBox";
import Sidemenu from "../modules/sidemenu";
import ToTop from "../modules/toTop";

/**
 * =====================================================================
 *  타입 선언부
 * =====================================================================
 */
type TFilterKey = "lang" | "license" | "type" | "sort";

/**
 * =====================================================================
 *  상수 선언부
 * =====================================================================
 */
// 필터 기본값
const FILTER_DEFAULTS: Record<TFilterKey, string> = {
  lang: "all",
  license: "all",
  type: "all",
  sort: "date",
};

// 필터 키값
const FILTER_KEYS = Object.keys(FILTER_DEFAULTS) as TFilterKey[];

// 필터 셀렉트박스 정의
const FILTER_SELECTS: {
  key: TFilterKey;
  title: string;
  icon: string;
  options: { value: string; name: string }[];
}[] = [
  {
    key: "lang",
    title: "언어 선택",
    icon: "bi-globe2",
    options: [
      { value: "all", name: "전체" },
      { value: "kr", name: "한국어" },
      { value: "en", name: "영어" },
    ],
  },
  {
    key: "license",
    title: "허용 범위",
    icon: "bi-shield-shaded",
    options: [
      { value: "all", name: "전체" },
      { value: "print", name: "인쇄물" },
      { value: "web", name: "웹 서비스" },
      { value: "video", name: "영상물" },
      { value: "package", name: "포장지" },
      { value: "embed", name: "임베딩" },
      { value: "bici", name: "BI/CI" },
      { value: "ofl", name: "OFL" },
    ],
  },
  {
    key: "type",
    title: "폰트 타입",
    icon: "bi-type",
    options: [
      { value: "all", name: "전체" },
      { value: "sans-serif", name: "고딕" },
      { value: "serif", name: "명조" },
      { value: "hand-writing", name: "손글씨" },
      { value: "display", name: "장식체" },
      { value: "pixel", name: "픽셀체" },
    ],
  },
  {
    key: "sort",
    title: "정렬 기준",
    icon: "bi-sort-down",
    options: [
      { value: "date", name: "최신순" },
      { value: "view", name: "조회순" },
      { value: "like", name: "인기순" },
      { value: "name", name: "이름순" },
    ],
  },
];

// 약관 링크 정의
const TERMS_LINKS = [
  { href: "/terms", icon: "bi-wrench-adjustable", label: "서비스 이용약관" },
  {
    href: "/privacy",
    icon: "bi-file-earmark-lock",
    label: "개인정보 처리방침",
  },
];

// 하이드레이션 이후(클라이언트)인지 판별하기 위한 스토어
const emptySubscribe = () => () => {};

interface IProps {
  deviceType: TDeviceType;
}

export default function IndexPage({ deviceType }: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  // 쿼리스트링
  const searchParams = useSearchParams();
  // 검색 키워드
  const search = searchParams?.get("search") || "";
  // 검색 필터링
  const filter = searchParams?.get("filter") || "";
  // 세션
  const { data } = useSession();
  // 유저
  const user = data?.user as ISessionUser;
  // 쿠키
  const [cookies, setCookie, removeCookie] = useCookies(FILTER_KEYS);

  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  // 입력된 텍스트
  const [text, setText] = useState("");
  // 폰트 검색 키워드
  const [searchword, setSearchword] = useState(search);
  // 사이드 메뉴 확장 여부 (모바일은 접힌 상태로 시작, 서버에서 받은 기기 유형 기준)
  const [expand, setExpand] = useState(
    () => !(deviceType === "IOS" || deviceType === "AOS"),
  );
  // 서버 렌더링 결과와 일치시키기 위해 하이드레이션 전에는 기본값 사용
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 필터 값 (쿠키 기반 파생 값)
   */
  const getFilter = (key: TFilterKey): string => {
    return (isClient ? cookies[key] : undefined) || FILTER_DEFAULTS[key];
  };
  const filters: Record<TFilterKey, string> = {
    lang: getFilter("lang"),
    license: getFilter("license"),
    type: getFilter("type"),
    sort: getFilter("sort"),
  };

  /**
   * 필터링 리셋 버튼 활성화 여부
   */
  const enableReset =
    FILTER_KEYS.some((key) => filters[key] !== FILTER_DEFAULTS[key]) ||
    text !== "" ||
    searchword !== "";

  /**
   * 옵션 변경 이벤트 핸들러 (쿠키에 저장)
   */
  const handleOptionChange = (
    key: TFilterKey,
    e: React.ChangeEvent<HTMLInputElement>,
  ): void => {
    if (!e.target.checked) return;

    setCookie(key, e.target.value, {
      path: "/",
      expires: commUtil.getCookieExpires(),
      secure: true,
      sameSite: "lax",
    });
  };

  /**
   * 폰트 검색어 변경 이벤트 핸들러 (디바운스)
   */
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const value = e.target.value;

    clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => setSearchword(value), 500);
  };

  /**
   * 검색 조건 초기화 이벤트 핸들러
   */
  const handleReset = (): void => {
    clearTimeout(searchTimerRef.current);

    // 쿠키 삭제 (필터는 기본값으로 돌아감)
    FILTER_KEYS.forEach((key) => removeCookie(key, { path: "/" }));

    // 입력값 리셋
    setText("");
    setSearchword("");

    if (searchInputRef.current) searchInputRef.current.value = "";
  };

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  // 언마운트 시 디바운스 타이머 정리
  useEffect(() => {
    return () => clearTimeout(searchTimerRef.current);
  }, []);

  return (
    <>
      <div className="w-full flex">
        <Sidemenu
          expand={expand}
          handleExpand={(e) => setExpand(e.target.checked)}
          enableReset={enableReset}
          handleReset={handleReset}
        >
          <h2 className="font-bold mb-4 text-theme-2 dark:text-theme-w">
            폰트 미리보기
          </h2>
          <textarea
            id="text-p"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="custom-sm-scrollbar resize-none w-full h-48 px-3.5 py-3 rounded-lg border-2 border-transparent focus:border-theme-h-1 focus:dark:border-theme-f-8 dark:text-theme-w bg-theme-h-e dark:bg-theme-d-4 placeholder-theme-5 dark:placeholder-theme-d-c"
            placeholder="원하는 문구를 적어보세요."
          ></textarea>
          <div className="w-full h-px my-4 mb-8 bg-theme-b dark:bg-theme-d-6"></div>
          <h2 className="font-bold mb-4 text-theme-2 dark:text-theme-w">
            필터
          </h2>
          <input
            id="text-s"
            ref={searchInputRef}
            onChange={handleSearch}
            type="text"
            placeholder="폰트, 회사명을 검색해 보세요."
            defaultValue={search}
            className="w-full px-3.5 py-3 mb-2 rounded-lg border-2 border-transparent text-theme-2 dark:text-theme-w focus:border-theme-h-1 focus:dark:border-theme-f-8 bg-theme-h-e dark:bg-theme-d-4 placeholder-theme-5 dark:placeholder-theme-d-c"
          />
          {FILTER_SELECTS.map(({ key, title, icon, options }) => (
            <SelectBox
              key={key}
              title={title}
              icon={icon}
              value={key}
              select={filters[key]}
              options={options}
              optionChange={(e) => handleOptionChange(key, e)}
            />
          ))}
          <h2 className="font-bold mt-8 mb-4 text-theme-2 dark:text-theme-w">
            약관
          </h2>
          <div className="w-full">
            {TERMS_LINKS.map(({ href, icon, label }) => (
              <Link
                key={href}
                href={href}
                className="w-full h-16 px-4 flex justify-between items-center rounded-lg cursor-pointer border-2 border-transparent text-theme-2 dark:text-theme-w hover:bg-theme-e hover:dark:bg-theme-d-4"
                {...sideMenuPressEvents()}
              >
                <div className="flex items-center gap-3 font-medium">
                  <i className={`${icon} text-lg bi`}></i>
                  {label}
                </div>
                <i className="fa-solid fa-angle-right"></i>
              </Link>
            ))}
          </div>
        </Sidemenu>
        <FontBox
          expand={expand}
          license={filters.license}
          lang={filters.lang}
          type={filters.type}
          sort={filters.sort}
          user={user}
          filter={filter}
          searchword={searchword}
          text={text}
        />
      </div>

      {/* 맨위로 */}
      <ToTop />
    </>
  );
}
