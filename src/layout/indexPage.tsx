"use client";

import {
  getDeviceTypeClient,
  onSideMenuMouseDown,
  onSideMenuMouseUp,
} from "@/libs/common";
import { debounce } from "lodash";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useCookies } from "react-cookie";
import FontBox from "../modules/font/fontBox";
import SelectBox from "../modules/selectBox";
import Sidemenu from "../modules/sidemenu";
import ToTop from "../modules/toTop";

// 쿠키 유효기간: 1달
const expires = new Date();
expires.setMonth(expires.getMonth() + 1);
// 경과된 쿠키 유효기간: -1달
const expired = new Date();
expired.setMonth(expired.getMonth() - 1);

export default function IndexPage() {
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
  // 기기
  const deviceType = getDeviceTypeClient();
  // 쿠키
  const [cookies, setCookie] = useCookies(["license", "lang", "type", "sort"]);
  // 디폴트 검색 키워드
  const defaultSearchword = search ? search.toString() : "";

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  // 라이센스
  const [license, setLicense] = useState<string>("all");
  // 언어
  const [lang, setLang] = useState<string>("all");
  // 폰트 유형
  const [type, setType] = useState<string>("all");
  // 정렬순
  const [sort, setSort] = useState<string>("date");
  // 입력된 텍스트
  const [text, setText] = useState<string>("");
  // 폰트 검색 키워드
  const [searchword, setSearchword] = useState<string>(defaultSearchword);
  //  필터링 페이지 확장 여부
  const [expand, setExpand] = useState<boolean>(
    deviceType && ["IOS", "AOS"].includes(deviceType) ? false : true,
  );
  // 필터링 리셋 여부
  const [enableReset, setEnableReset] = useState<boolean>(
    license === "all" &&
      lang === "all" &&
      type === "all" &&
      sort === "date" &&
      text === "" &&
      searchword === ""
      ? false
      : true,
  );

  /**
   * 옵션 - "허용 범위" 변경 이벤트 핸들러
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const handleLicenseOptionChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    if (e.target.checked) {
      setCookie("license", e.target.value, {
        path: "/",
        expires: expires,
        secure: true,
        sameSite: "strict",
      });
      setLicense(e.target.value);
    }
  };

  /**
   * 옵션 - "언어 선택" 변경 이벤트 핸들러
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const handleLangOptionChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ): void => {
    if (e.target.checked) {
      setCookie("lang", e.target.value, {
        path: "/",
        expires: expires,
        secure: true,
        sameSite: "strict",
      });
      setLang(e.target.value);
    }
  };

  /**
   * 옵션 - "폰트 형태" 변경 이벤트 핸들러
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const handleTypeOptionChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ): void => {
    if (e.target.checked) {
      setCookie("type", e.target.value, {
        path: "/",
        expires: expires,
        secure: true,
        sameSite: "strict",
      });
      setType(e.target.value);
    }
  };

  /**
   * 옵션 - "정렬순" 변경 이벤트 핸들러
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const handleSortOptionChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ): void => {
    if (e.target.checked) {
      setCookie("sort", e.target.value, {
        path: "/",
        expires: expires,
        secure: true,
        sameSite: "strict",
      });
      setSort(e.target.value);
    }
  };

  /**
   * 텍스트 입력 변경 이벤트 핸들러
   * @param {React.ChangeEvent<HTMLTextAreaElement>} e
   * @returns {void}
   */
  const handleTextChange = (
    e: React.ChangeEvent<HTMLTextAreaElement>,
  ): void => {
    setText(e.target.value);
  };

  /** 폰트 검색어 변경 디바운스로 메모리 최적화 */
  const debouncedSearch = debounce((e) => {
    if (e.target) setSearchword(e.target.value);
    else setSearchword("");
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
   * 검색 조건 초기화 이벤트 핸들러
   * @returns {void}
   */
  const handleReset = (): void => {
    // 상태 리셋
    setLicense("all");
    setLang("all");
    setType("all");
    setSort("date");
    setText("");
    setSearchword("");

    // 쿠키 리셋
    setCookie("license", "all", {
      path: "/",
      expires: expired,
      secure: true,
      sameSite: "strict",
    });
    setCookie("lang", "all", {
      path: "/",
      expires: expired,
      secure: true,
      sameSite: "strict",
    });
    setCookie("type", "all", {
      path: "/",
      expires: expired,
      secure: true,
      sameSite: "strict",
    });
    setCookie("sort", "date", {
      path: "/",
      expires: expired,
      secure: true,
      sameSite: "strict",
    });

    // 문구 리셋
    const textP = document.getElementById("text-p") as HTMLTextAreaElement;
    const textS = document.getElementById("text-s") as HTMLInputElement;
    textP.value = "";
    textS.value = "";
  };

  /**
   * 사이드 메뉴 확대/축소 변경 이벤트 핸들러
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const handleExpand = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setExpand(e.target.checked);
  };

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  // 선택값 변경
  useEffect(() => {
    setLicense(cookies.license || "all");
    setLang(cookies.lang || "all");
    setType(cookies.type || "all");
    setSort(cookies.sort || "date");
  }, [cookies.license, cookies.lang, cookies.type, cookies.sort]);
  useEffect(() => {
    if (
      license !== "all" ||
      lang !== "all" ||
      type !== "all" ||
      sort !== "date" ||
      text !== "" ||
      searchword !== ""
    ) {
      setEnableReset(true);
    } else {
      setEnableReset(false);
    }
  }, [license, lang, type, sort, text, searchword, enableReset]);

  return (
    <>
      <div className="w-full flex">
        <Sidemenu
          expand={expand}
          handleExpand={handleExpand}
          enableReset={enableReset}
          handleReset={handleReset}
        >
          <h2 className="font-bold mb-4 text-theme-2 dark:text-theme-w">
            폰트 미리보기
          </h2>
          <textarea
            id="text-p"
            className="custom-sm-scrollbar resize-none w-full h-48 px-3.5 py-3 rounded-lg border-2 border-transparent focus:border-theme-h-1 focus:dark:border-theme-f-8 dark:text-theme-w bg-theme-h-e dark:bg-theme-d-4 placeholder-theme-5 dark:placeholder-theme-d-c"
            placeholder="원하는 문구를 적어보세요."
            onChange={handleTextChange}
          ></textarea>
          <div className="w-full h-px my-4 mb-8 bg-theme-b dark:bg-theme-d-6"></div>
          <h2 className="font-bold mb-4 text-theme-2 dark:text-theme-w">
            필터
          </h2>
          <input
            id="text-s"
            onChange={handleSearch}
            type="text"
            placeholder="폰트, 회사명을 검색해 보세요."
            defaultValue={search}
            className="w-full px-3.5 py-3 mb-2 rounded-lg border-2 border-transparent text-theme-2 dark:text-theme-w focus:border-theme-h-1 focus:dark:border-theme-f-8 bg-theme-h-e dark:bg-theme-d-4 placeholder-theme-5 dark:placeholder-theme-d-c"
          />
          <SelectBox
            title="언어 선택"
            icon="bi-globe2"
            value="lang"
            select={lang}
            options={[
              { value: "all", name: "전체" },
              { value: "kr", name: "한국어" },
              { value: "en", name: "영어" },
            ]}
            optionChange={handleLangOptionChange}
          />
          <SelectBox
            title="허용 범위"
            icon="bi-shield-shaded"
            value="license"
            select={license}
            options={[
              { value: "all", name: "전체" },
              { value: "print", name: "인쇄물" },
              { value: "web", name: "웹 서비스" },
              { value: "video", name: "영상물" },
              { value: "package", name: "포장지" },
              { value: "embed", name: "임베딩" },
              { value: "bici", name: "BI/CI" },
              { value: "ofl", name: "OFL" },
            ]}
            optionChange={handleLicenseOptionChange}
          />
          <SelectBox
            title="폰트 타입"
            icon="bi-type"
            value="type"
            select={type}
            options={[
              { value: "all", name: "전체" },
              { value: "sans-serif", name: "고딕" },
              { value: "serif", name: "명조" },
              { value: "hand-writing", name: "손글씨" },
              { value: "display", name: "장식체" },
              { value: "pixel", name: "픽셀체" },
            ]}
            optionChange={handleTypeOptionChange}
          />
          <SelectBox
            title="정렬 기준"
            icon="bi-sort-down"
            value="sort"
            select={sort}
            options={[
              { value: "date", name: "최신순" },
              { value: "view", name: "조회순" },
              { value: "like", name: "인기순" },
              { value: "name", name: "이름순" },
            ]}
            optionChange={handleSortOptionChange}
          />
          <h2 className="font-bold mt-8 mb-4 text-theme-2 dark:text-theme-w">
            약관
          </h2>
          <div className="w-full">
            <Link
              href="/terms"
              rel="noopener noreferrer"
              className="w-full h-16 px-4 flex justify-between items-center rounded-lg cursor-pointer border-2 border-transparent text-theme-2 dark:text-theme-w hover:bg-theme-e hover:dark:bg-theme-d-4"
              onMouseDown={onSideMenuMouseDown}
              onMouseUp={onSideMenuMouseUp}
              onMouseOut={onSideMenuMouseUp}
            >
              <div className="flex items-center gap-3 font-medium">
                <i className="text-lg bi bi-wrench-adjustable"></i>
                서비스 이용약관
              </div>
              <i className="fa-solid fa-angle-right"></i>
            </Link>
            <Link
              href="/privacy"
              rel="noopener noreferrer"
              className="w-full h-16 px-4 flex justify-between items-center rounded-lg cursor-pointer border-2 border-transparent text-theme-2 dark:text-theme-w hover:bg-theme-e hover:dark:bg-theme-d-4"
              onMouseDown={onSideMenuMouseDown}
              onMouseUp={onSideMenuMouseUp}
              onMouseOut={onSideMenuMouseUp}
            >
              <div className="flex items-center gap-3 font-medium">
                <i className="text-lg bi bi-file-earmark-lock"></i>
                개인정보 처리방침
              </div>
              <i className="fa-solid fa-angle-right"></i>
            </Link>
          </div>
        </Sidemenu>
        <FontBox
          expand={expand}
          license={license}
          lang={lang}
          type={type}
          sort={sort}
          user={user}
          filter={filter ? filter.toString() : ""}
          searchword={searchword}
          text={text}
        />
      </div>

      {/* 맨위로 */}
      <ToTop />
    </>
  );
}
