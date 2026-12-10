"use client";

import { onMouseDown, onMouseOut, onMouseUp } from "@/libs/common";
import SearchInput from "@/modules/searchInput";
import dateUtil from "@/utils/dateUtil";
import { Pagination } from "@mui/material";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface IProps {
  page: number;
  filter: string;
  search: string;
  count?: number;
  list?: IIssue[];
}

export default function AdminIssueListPage(props: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const { page = 1, filter, search, list, count } = props;
  // router
  const router = useRouter();

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 페이지 변경 이벤트 핸들러
   * @param {React.ChangeEvent<unknown>} e
   * @param {number} value
   * @returns {void}
   */
  const handlePageChange = (
    e: React.ChangeEvent<unknown>,
    value: number,
  ): void => {
    router.push(
      `/admin/issue/list${value === 1 ? "" : `?page=${value}`}${
        filter === "all" ? "" : `${value === 1 ? "?" : "&"}filter=${filter}`
      }${
        search === ""
          ? ""
          : `${value === 1 && filter === "all" ? "?" : "&"}search=${search}`
      }`,
    );
  };

  /**
   * 핕터 변경 이벤트 핸들러
   * @param {React.MouseEvent<HTMLButtonElement>} e
   * @returns {void}
   */
  const handleFilterChange = (e: React.MouseEvent<HTMLButtonElement>): void => {
    router.push(
      `/admin/issue/list${
        e.currentTarget.value === "all"
          ? ""
          : `?filter=${e.currentTarget.value}`
      }${
        search === ""
          ? ""
          : `${
              page === 1 && e.currentTarget.value === "all" ? "?" : "&"
            }search=${search}`
      }`,
    );
  };

  /**
   * 검색어 변경 이벤트 핸들러
   * @returns {void}
   */
  const handleSearchClick = (): void => {
    const input = document.getElementById("search") as HTMLInputElement;
    router.push(
      `/admin/issue/list${filter === "all" ? "" : `?filter=${filter}`}${
        input.value === ""
          ? ""
          : `${page === 1 && filter === "all" ? "?" : "&"}search=${input.value}`
      }`,
    );
  };

  return (
    <form
      onSubmit={(e) => e.preventDefault()}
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
          <button onClick={handleSearchClick} className="hidden">
            검색
          </button>
        </div>
        <div className="flex items-center gap-1.5 mb-4">
          <button
            onClick={handleFilterChange}
            value="all"
            onMouseDown={(e) => onMouseDown(e, 0.9, true)}
            onMouseUp={onMouseUp}
            onMouseOut={onMouseOut}
            className={`${
              filter === "all"
                ? "bg-theme-h-1 dark:bg-theme-f-8 text-theme-w dark:text-theme-d-2"
                : "text-theme-5 dark:text-theme-d-c hover:text-theme-h-1 hover:dark:text-theme-f-8"
            } w-20 h-9 flex justify-center items-center rounded-lg`}
          >
            전체
          </button>
          <button
            onClick={handleFilterChange}
            value="font"
            onMouseDown={(e) => onMouseDown(e, 0.9, true)}
            onMouseUp={onMouseUp}
            onMouseOut={onMouseOut}
            className={`${
              filter === "font"
                ? "bg-theme-h-1 dark:bg-theme-f-8 text-theme-w dark:text-theme-d-2"
                : "text-theme-5 dark:text-theme-d-c hover:text-theme-h-1 hover:dark:text-theme-f-8"
            } w-20 h-9 flex justify-center items-center rounded-lg`}
          >
            폰트
          </button>
          <button
            onClick={handleFilterChange}
            value="bug"
            onMouseDown={(e) => onMouseDown(e, 0.9, true)}
            onMouseUp={onMouseUp}
            onMouseOut={onMouseOut}
            className={`${
              filter === "bug"
                ? "bg-theme-h-1 dark:bg-theme-f-8 text-theme-w dark:text-theme-d-2"
                : "text-theme-5 dark:text-theme-d-c hover:text-theme-h-1 hover:dark:text-theme-f-8"
            } w-20 h-9 flex justify-center items-center rounded-lg`}
          >
            버그
          </button>
          <button
            onClick={handleFilterChange}
            value="etc"
            onMouseDown={(e) => onMouseDown(e, 0.9, true)}
            onMouseUp={onMouseUp}
            onMouseOut={onMouseOut}
            className={`${
              filter === "etc"
                ? "bg-theme-h-1 dark:bg-theme-f-8 text-theme-w dark:text-theme-d-2"
                : "text-theme-5 dark:text-theme-d-c hover:text-theme-h-1 hover:dark:text-theme-f-8"
            } w-20 h-9 flex justify-center items-center rounded-lg`}
          >
            기타
          </button>
        </div>
        <div className="w-full">
          <div className="w-full text-sm">
            <div className="flex flex-col gap-3">
              {list && list.length > 0 ? (
                <>
                  {list.map((issue: IIssue) => {
                    return (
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
                          [
                          {issue.issue_type === "font"
                            ? "폰트"
                            : issue.issue_type === "bug"
                              ? "버그"
                              : "기타"}
                          ] {issue.issue_content}
                        </div>
                      </div>
                    );
                  })}
                </>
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
            page={Number(page)}
            onChange={handlePageChange}
            shape="rounded"
          />
        </div>
      </div>
    </form>
  );
}
