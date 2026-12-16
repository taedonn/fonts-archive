"use client";

import { pressEvents } from "@/libs/common";
import { ADMIN_FONT_FILTERS, FONT_TYPE_LABELS } from "@/libs/constants";
import SearchInput from "@/modules/searchInput";
import commUtil from "@/utils/commUtil";
import dateUtil from "@/utils/dateUtil";
import { Pagination } from "@mui/material";
import Link from "next/link";
import { useRouter } from "next/navigation";

/**
 * =====================================================================
 *  상수 선언부
 * =====================================================================
 */
const URL = "/admin/font/list";

interface IProps {
  page: number;
  filter: string;
  search: string;
  count: number;
  fonts: IFont[];
}

export default function AdminFontListPage({
  page,
  filter,
  search,
  count,
  fonts,
}: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const router = useRouter();

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 페이지 변경 (필터, 검색어 유지)
   */
  const handlePageChange = (
    _: React.ChangeEvent<unknown>,
    value: number,
  ): void => {
    router.push(
      commUtil.buildUrl({
        url: URL,
        page: value,
        filter,
        defaultFilter: "date",
        search,
      }),
    );
  };

  /**
   * 필터 변경 (검색어 유지, 1페이지로 이동)
   */
  const handleFilterChange = (value: string): void => {
    router.push(
      commUtil.buildUrl({
        url: URL,
        filter: value,
        defaultFilter: "date",
        search,
      }),
    );
  };

  /**
   * 검색 (필터 유지, 1페이지로 이동)
   */
  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();

    // id 또는 name 으로 폼 요소 조회
    const input = e.currentTarget.elements.namedItem(
      "search",
    ) as HTMLInputElement | null;

    router.push(
      commUtil.buildUrl({
        url: URL,
        filter,
        defaultFilter: "date",
        search: input?.value,
      }),
    );
  };

  return (
    <form
      onSubmit={handleSearchSubmit}
      className="w-full px-4 flex flex-col justify-center items-center text-theme-2 dark:text-theme-w"
    >
      <div className="w-full md:w-180 flex flex-col justify-center my-16 lg:my-24 mt-8 lg:mt-16">
        <h2 className="text-2xl font-bold mb-6">폰트 목록</h2>
        <div className="flex items-center mb-10">
          <SearchInput
            id="search"
            placeholder="폰트 검색"
            value={search}
            color="light"
          />
          {/* Enter 입력 시 폼 제출을 위한 숨김 버튼 */}
          <button type="submit" tabIndex={-1} className="hidden">
            검색
          </button>
        </div>
        <div className="flex items-center gap-1.5 mb-4">
          {ADMIN_FONT_FILTERS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              onClick={() => handleFilterChange(value)}
              {...pressEvents(0.9)}
              className={`${
                filter === value
                  ? "bg-theme-h-1 dark:bg-theme-f-8 text-theme-w dark:text-theme-d-2"
                  : "text-theme-5 dark:text-theme-d-c hover:text-theme-h-1 hover:dark:text-theme-f-8"
              } w-20 h-9 flex justify-center items-center rounded-lg`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="w-full">
          <div className="w-full text-sm">
            <div className="flex flex-col gap-3">
              {fonts && fonts.length > 0 ? (
                fonts.map((font) => (
                  <div
                    key={font.code}
                    className="px-6 py-4 relative rounded-lg bg-theme-f dark:bg-theme-d-3"
                  >
                    <div className="flex tlg:flex-col lg:items-center gap-2 mb-2">
                      <Link
                        href={`/admin/font/edit?code=${font.code}`}
                        className="block text-theme-h-1 dark:text-theme-f-8 hover:underline"
                      >
                        {font.name}
                      </Link>
                      <div className="flex gap-2 items-center">
                        <div className="text-xs text-theme-5 dark:text-theme-d-c">
                          {dateUtil.setDate(font.created_at, "YYYY-MM-DD")}
                        </div>
                        <div className="text-xs text-theme-5 dark:text-theme-d-c">
                          {font.lang}
                        </div>
                      </div>
                    </div>
                    <div className="w-full flex gap-3 text-sm">
                      <div>
                        [{FONT_TYPE_LABELS[font.font_type] ?? "픽셀체"}]
                      </div>
                      <div>조회수: {font.view}</div>
                      <div>좋아요수: {font.like}</div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="h-16 text-base flex justify-center items-center text-center">
                  폰트가 없습니다.
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="w-full flex justify-center mt-6">
          <Pagination
            count={count}
            page={page}
            onChange={handlePageChange}
            shape="rounded"
          />
        </div>
      </div>
    </form>
  );
}
