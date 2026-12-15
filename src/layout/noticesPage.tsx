"use client";

import { searchNotices } from "@/functions/fnApiNotices";
import { onMouseDown, onMouseOut, onMouseUp } from "@/libs/common";
import AdSense from "@/modules/adSense";
import SearchInput from "@/modules/searchInput";
import dateUtil from "@/utils/dateUtil";
import { useState } from "react";

/**
 * =====================================================================
 *  상수 선언부
 * =====================================================================
 */
// 공지 유형 탭
const NOTICE_TYPES = [
  { value: "all", label: "전체" },
  { value: "service", label: "서비스" },
  { value: "font", label: "폰트" },
];

// 공지 유형 표시명
const NOTICE_TYPE_LABELS: Record<string, string> = {
  service: "서비스",
  font: "폰트",
};

// 구글 애드센스
const AD_PC = {
  style: "display: inline-block; width: 728px; height: 90px;",
  client: "ca-pub-7819549426971576",
  slot: "3707368535",
};
const AD_MOBILE = {
  style: "display: inline-block; width: 300px; height: 100px;",
  client: "ca-pub-7819549426971576",
  slot: "1032069893",
};

/**
 * 공지사항 항목 컴포넌트
 */
function NoticeItem({ notice }: { notice: INotice }) {
  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="notice w-full flex flex-col gap-3">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`${
          isOpen
            ? "border-theme-h-1 dark:border-theme-f-8 bg-transparent"
            : "border-transparent bg-theme-f dark:bg-theme-d-3 hover:border-theme-h-1 hover:dark:border-theme-f-8"
        } w-full rounded-lg cursor-pointer border-2 text-left`}
      >
        <div className="w-full h-14 text-sm flex justify-between items-center">
          <div className="flex items-center">
            <div className="lg:w-20 w-25 shrink-0 flex justify-center items-center">
              <div className="px-1 border-b-2 border-theme-h-1 dark:border-theme-f-8 selection:bg-transparent">
                {NOTICE_TYPE_LABELS[notice.notice_type] ?? "폰트"}
              </div>
            </div>
            <div className="w-full ml-3 selection:bg-transparent">
              <div className="ellipsed-text">{notice.notice_title}</div>
            </div>
          </div>
          <div className="flex items-center mr-5 text-theme-5 dark:text-theme-d-c">
            <div className="w-20 selection:bg-transparent">
              {dateUtil.setDate(notice.notice_created_at, "YYYY-MM-DD")}
            </div>
            <i
              className={`${
                isOpen ? "rotate-90" : ""
              } text-xs ml-5 duration-100 fa-solid fa-angle-right`}
            ></i>
          </div>
        </div>
      </button>
      <pre
        className={`${
          isOpen ? "h-auto py-6 mb-3" : "h-0"
        } font-sans w-full whitespace-pre-wrap px-8 text-sm leading-6 duration-100 flex items-center rounded-lg overflow-hidden bg-theme-f dark:bg-theme-d-3`}
      >
        {notice.notice_content}
      </pre>
    </div>
  );
}

/**
 * 메인 컴포넌트
 */
interface IProps {
  notices: INotice[];
}

export default function NoticesPage({ notices }: IProps) {
  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  // 전체 공지 (검색 결과로 갱신됨)
  const [allNotices, setAllNotices] = useState(notices);
  // 선택된 공지 유형
  const [type, setType] = useState("all");

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 유형별 공지 목록
   */
  const getNoticesByType = (value: string): INotice[] =>
    value === "all"
      ? allNotices
      : allNotices.filter((notice) => notice.notice_type === value);
  const noticesList = getNoticesByType(type);

  /**
   * 공지사항 검색 (Enter)
   */
  const searchNoticesOnEnter = async (
    e: React.KeyboardEvent<HTMLInputElement>,
  ): Promise<void> => {
    if (e.key !== "Enter") return;

    try {
      const res = await searchNotices({ text: e.currentTarget.value });

      if (res.ok && res.notices) setAllNotices(res.notices);
    } catch (error) {
      console.error("공지사항 검색에 실패했습니다.", error);
    }
  };

  return (
    <>
      <div className="w-full px-4 flex flex-col justify-center items-center my-16 lg:my-24 mt-8 lg:mt-16 text-theme-2 dark:text-theme-w">
        <div className="notices w-full md:w-182 flex flex-col justify-center">
          <div className="flex items-center mb-6">
            <h2 className="text-2xl text-theme-2 dark:text-theme-w font-bold">
              공지사항
            </h2>
            <h3 className="ml-4">폰트 업데이트 & 소식</h3>
          </div>
          <div className="relative mb-10">
            <SearchInput
              onkeyup={searchNoticesOnEnter}
              id="search"
              placeholder="검색어 입력"
              color="light"
            />
          </div>

          {/* Google AdSense */}
          <div className="w-full flex">
            <AdSense pc={AD_PC} mobile={AD_MOBILE} marginBottom={1.25} />
          </div>

          {/* 공지 유형 */}
          <div className="flex items-center gap-1.5 mb-4">
            {NOTICE_TYPES.map(({ value, label }) => (
              <div key={value}>
                <input
                  onChange={() => setType(value)}
                  type="radio"
                  id={value}
                  name="type"
                  className="hidden"
                  checked={type === value}
                />
                <label
                  htmlFor={value}
                  onMouseDown={(e) => onMouseDown(e, 0.9, true)}
                  onMouseUp={onMouseUp}
                  onMouseOut={onMouseOut}
                  className={`${
                    type === value
                      ? "text-theme-w dark:text-theme-d-2 bg-theme-h-1 dark:bg-theme-f-8"
                      : "text-theme-5 dark:text-theme-d-c"
                  } w-24 h-9 flex justify-center items-center cursor-pointer rounded-lg`}
                >
                  {label}
                  <div className="text-sm ml-0.5">
                    ({getNoticesByType(value).length})
                  </div>
                </label>
              </div>
            ))}
          </div>

          {/* 공지 목록 */}
          {noticesList.length > 0 ? (
            noticesList.map((notice) => (
              <NoticeItem key={notice.notice_id} notice={notice} />
            ))
          ) : (
            <div className="w-full h-20 flex justify-center items-center text-sm text-center border-t border-theme-b dark:border-theme-d-6">
              공지사항을 찾을 수 없습니다.
            </div>
          )}

          {/* Google AdSense */}
          <div className="w-full flex">
            <AdSense pc={AD_PC} mobile={AD_MOBILE} marginTop={1} />
          </div>
        </div>
      </div>
    </>
  );
}
