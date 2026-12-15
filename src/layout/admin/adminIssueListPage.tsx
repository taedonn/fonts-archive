"use client";

import { onMouseDown, onMouseOut, onMouseUp } from "@/libs/common";
import SearchInput from "@/modules/searchInput";
import dateUtil from "@/utils/dateUtil";
import { Pagination } from "@mui/material";
import Link from "next/link";
import { useRouter } from "next/navigation";

/**
 * =====================================================================
 *  상수 선언부
 * =====================================================================
 */
// 문의 유형 필터
const FILTERS = [
  { value: "all", label: "전체" },
  { value: "font", label: "폰트" },
  { value: "bug", label: "버그" },
  { value: "etc", label: "기타" },
];

// 문의 유형 표시명
const ISSUE_TYPE_LABELS: Record<string, string> = {
  font: "폰트",
  bug: "버그",
};

/**
 * =====================================================================
 *  유틸 선언부
 * =====================================================================
 */
/**
 * 문의 목록 URL 생성 (기본값인 항목은 쿼리스트링에서 생략)
 */
const buildUrl = ({
  page = 1,
  filter = "all",
  search = "",
}: {
  page?: number;
  filter?: string;
  search?: string;
}): string => {
  const params = new URLSearchParams();

  if (page !== 1) params.set("page", String(page));
  if (filter !== "all") params.set("filter", filter);
  if (search !== "") params.set("search", search);

  const query = params.toString();

  return `/admin/issue/list${query ? `?${query}` : ""}`;
};

interface IProps {
  page: number;
  filter: string;
  search: string;
  count?: number;
  list?: IIssue[];
}

export default function AdminIssueListPage({
  page = 1,
  filter,
  search,
  list,
  count,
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
    router.push(buildUrl({ page: value, filter, search }));
  };

  /**
   * 필터 변경 (검색어 유지, 1페이지로 이동)
   */
  const handleFilterChange = (value: string): void => {
    router.push(buildUrl({ filter: value, search }));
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

    router.push(buildUrl({ filter, search: input?.value ?? "" }));
  };

  return (
    <form
      onSubmit={handleSearchSubmit}
      className="w-full px-4 flex flex-col justify-center items-center text-theme-2 dark:text-theme-w"
    >
      <div className="w-180 tmd:w-full flex flex-col justify-center my-16 lg:my-24 mt-8 lg:mt-16">
        <h2 className="text-2xl font-bold mb-6">문의 목록</h2>
        <div className="flex items-center mb-10">
          <SearchInput
            id="search"
            placeholder="제목/내용"
            value={search}
            color="light"
          />
          {/* Enter 입력 시 폼 제출을 위한 숨김 버튼 */}
          <button type="submit" tabIndex={-1} className="hidden">
            검색
          </button>
        </div>
        <div className="flex items-center gap-1.5 mb-4">
          {FILTERS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              onClick={() => handleFilterChange(value)}
              onMouseDown={(e) => onMouseDown(e, 0.9, true)}
              onMouseUp={onMouseUp}
              onMouseOut={onMouseOut}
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
              {list && list.length > 0 ? (
                list.map((issue) => (
                  <div
                    key={issue.issue_id}
                    className="px-6 py-4 relative rounded-lg bg-theme-f dark:bg-theme-d-3"
                  >
                    <div className="flex tlg:flex-col lg:items-center gap-2 mb-2">
                      <Link
                        href={`/admin/issue/${issue.issue_id}`}
                        className="block text-theme-h-1 dark:text-theme-f-8 hover:underline"
                      >
                        {issue.issue_title}
                      </Link>
                      <div className="flex gap-2 items-center">
                        <div className="text-xs text-theme-5 dark:text-theme-d-c">
                          {dateUtil.setDate(
                            issue.issue_created_at,
                            "YYYY-MM-DD",
                          )}
                        </div>
                        <div
                          className={`text-xs ${
                            issue.issue_closed
                              ? "text-theme-h-1 dark:text-theme-f-8"
                              : "text-theme-5 dark:text-theme-d-c"
                          }`}
                        >
                          {issue.issue_closed ? "답변 완료" : "답변 중"}
                        </div>
                      </div>
                    </div>
                    <div className="w-full overflow-hidden">
                      [{ISSUE_TYPE_LABELS[issue.issue_type] ?? "기타"}]{" "}
                      {issue.issue_content}
                    </div>
                  </div>
                ))
              ) : (
                <div className="h-16 text-base flex justify-center items-center text-center">
                  문의가 없습니다.
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="w-full flex justify-center mt-3">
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
