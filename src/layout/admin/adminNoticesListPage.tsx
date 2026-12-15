"use client";

import { onMouseDown, onMouseOut, onMouseUp } from "@/libs/common";
import { ADMIN_NOTICE_FILTERS } from "@/libs/constants";
import SearchInput from "@/modules/searchInput";
import dateUtil from "@/utils/dateUtil";
import { Pagination } from "@mui/material";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

/**
 * =====================================================================
 *  유틸 선언부
 * =====================================================================
 */
/**
 * 공지 목록 URL 생성 (기본값인 항목은 쿼리스트링에서 생략)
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

  const queryString = params.toString();

  return `/admin/notices/list${queryString === "" ? "" : `?${queryString}`}`;
};

/**
 * 공지사항 항목 컴포넌트
 */
interface INoticeItemProps {
  notice: INotice;
}

function NoticeItem({ notice }: INoticeItemProps) {
  return (
    <div className="px-6 py-4 relative rounded-lg bg-theme-f dark:bg-theme-d-3">
      <div className="flex tlg:flex-col lg:items-center gap-2 mb-2">
        <Link
          href={`/admin/notices/${notice.notice_id}`}
          className="block text-theme-h-1 dark:text-theme-f-8 hover:underline"
        >
          {notice.notice_title}
        </Link>
        <div className="flex gap-2 items-center">
          <div className="text-xs text-theme-5 dark:text-theme-d-c">
            {dateUtil.setDate(notice.notice_created_at, "YYYY-MM-DD")}
          </div>
        </div>
      </div>
      <div className="w-full">
        <div className="ellipsed-text w-full">{notice.notice_content}</div>
      </div>
    </div>
  );
}

/**
 * 메인 컴포넌트
 */
interface IProps {
  page: number;
  filter: string;
  search: string;
  count?: number;
  list?: INotice[];
}

export default function AdminNoticesListPage({
  page,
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
  // 페이지 이동 중 상태 (목록을 유지한 채 이동 진행 여부를 표시)
  const [isPending, startTransition] = useTransition();

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 목록 이동
   * - 현재 URL과 동일하면 불필요한 서버 요청을 하지 않습니다.
   */
  const navigate = (nextQuery: {
    page?: number;
    filter?: string;
    search?: string;
  }): void => {
    const nextUrl = buildUrl(nextQuery);

    if (nextUrl === buildUrl({ page, filter, search })) return;

    startTransition(() => {
      router.push(nextUrl);
    });
  };

  /**
   * 페이지 변경 이벤트 핸들러
   */
  const handlePageChange = (
    _: React.ChangeEvent<unknown>,
    value: number,
  ): void => {
    navigate({ page: value, filter, search });
  };

  /**
   * 필터 변경 이벤트 핸들러 (페이지는 1로 초기화)
   * @param {TNoticeFilter} value
   * @returns {void}
   */
  const handleFilterChange = (value: string): void => {
    navigate({ page: 1, filter: value, search });
  };

  /**
   * 검색 제출 이벤트 핸들러 (페이지는 1로 초기화)
   * @param {React.FormEvent<HTMLFormElement>} e
   * @returns {void}
   */
  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();

    const input = document.getElementById("search") as HTMLInputElement | null;

    if (!input) return;

    navigate({ page: 1, filter, search: input.value });
  };

  return (
    <form
      onSubmit={handleSearchSubmit}
      className="w-full px-4 flex flex-col justify-center items-center text-theme-2 dark:text-theme-w"
    >
      <div className="w-180 tmd:w-full flex flex-col justify-center my-16 lg:my-24 mt-8 lg:mt-16">
        <h2 className="text-2xl font-bold mb-6">공지 목록</h2>
        <div className="flex items-center mb-10">
          <SearchInput
            id="search"
            placeholder="제목/내용"
            value={search}
            color="light"
          />
        </div>
        <div className="flex items-center gap-1.5 mb-4">
          {ADMIN_NOTICE_FILTERS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => handleFilterChange(option.value)}
              onMouseDown={(e) => onMouseDown(e, 0.9, true)}
              onMouseUp={onMouseUp}
              onMouseOut={onMouseOut}
              className={`${
                filter === option.value
                  ? "bg-theme-h-1 dark:bg-theme-f-8 text-theme-w dark:text-theme-d-2"
                  : "text-theme-5 dark:text-theme-d-c hover:text-theme-h-1 hover:dark:text-theme-f-8"
              } w-20 h-9 flex justify-center items-center rounded-lg`}
            >
              {option.name}
            </button>
          ))}
        </div>
        <div
          aria-busy={isPending}
          className={`${
            isPending ? "opacity-60" : "opacity-100"
          } w-full text-sm transition-opacity`}
        >
          <div className="flex flex-col gap-3">
            {list && list.length > 0 ? (
              list.map((notice: INotice) => (
                <NoticeItem key={notice.notice_id} notice={notice} />
              ))
            ) : (
              <div className="h-16 text-base flex justify-center items-center text-center">
                공지가 없습니다.
              </div>
            )}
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
