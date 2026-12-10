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
  list?: IUser[];
}

export default function AdminUserListPage(props: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const { page, filter, search, list, count } = props;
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
      `/admin/user/list${value === 1 ? "" : `?page=${value}`}${
        filter === "date" ? "" : `${value === 1 ? "?" : "&"}filter=${filter}`
      }${
        search === ""
          ? ""
          : `${value === 1 && filter === "date" ? "?" : "&"}search=${search}`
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
      `/admin/user/list${
        e.currentTarget.value === "date"
          ? ""
          : `?filter=${e.currentTarget.value}`
      }${
        search === ""
          ? ""
          : `${
              page === 1 && e.currentTarget.value === "date" ? "?" : "&"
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
      `/admin/user/list${filter === "date" ? "" : `?filter=${filter}`}${
        input.value === ""
          ? ""
          : `${page === 1 && filter === "date" ? "?" : "&"}search=${
              input.value
            }`
      }`,
    );
  };

  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      className="w-full px-4 flex flex-col justify-center items-center text-theme-2 dark:text-theme-w"
    >
      <div className="w-full md:w-180 flex flex-col justify-center my-16 lg:my-24 mt-8 lg:mt-16">
        <h2 className="text-2xl font-bold mb-6">유저 목록</h2>
        <div className="flex items-center mb-10">
          <SearchInput
            id="search"
            placeholder="이름/아이디"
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
            value="date"
            onMouseDown={(e) => onMouseDown(e, 0.9, true)}
            onMouseUp={onMouseUp}
            onMouseOut={onMouseOut}
            className={`${
              filter === "date"
                ? "bg-theme-h-1 dark:bg-theme-f-8 text-theme-w dark:text-theme-d-2"
                : "text-theme-5 dark:text-theme-d-c hover:text-theme-h-1 hover:dark:text-theme-f-8"
            } w-20 h-9 flex justify-center items-center rounded-lg`}
          >
            최신순
          </button>
          <button
            onClick={handleFilterChange}
            value="name"
            onMouseDown={(e) => onMouseDown(e, 0.9, true)}
            onMouseUp={onMouseUp}
            onMouseOut={onMouseOut}
            className={`${
              filter === "name"
                ? "bg-theme-h-1 dark:bg-theme-f-8 text-theme-w dark:text-theme-d-2"
                : "text-theme-5 dark:text-theme-d-c hover:text-theme-h-1 hover:dark:text-theme-f-8"
            } w-20 h-9 flex justify-center items-center rounded-lg`}
          >
            이름순
          </button>
          <button
            onClick={handleFilterChange}
            value="report"
            onMouseDown={(e) => onMouseDown(e, 0.9, true)}
            onMouseUp={onMouseUp}
            onMouseOut={onMouseOut}
            className={`${
              filter === "report"
                ? "bg-theme-h-1 dark:bg-theme-f-8 text-theme-w dark:text-theme-d-2"
                : "text-theme-5 dark:text-theme-d-c hover:text-theme-h-1 hover:dark:text-theme-f-8"
            } w-20 h-9 flex justify-center items-center rounded-lg`}
          >
            신고순
          </button>
        </div>
        <div className="w-full">
          <div className="w-full text-sm">
            <div className="flex flex-col gap-3">
              {list && list.length > 0 ? (
                <>
                  {list.map((user: IUser) => {
                    return (
                      <div
                        key={user.user_no}
                        className="px-6 py-4 relative rounded-lg bg-theme-f dark:bg-theme-d-3"
                      >
                        <div className="flex tlg:flex-col lg:items-center gap-2 mb-2">
                          <Link
                            href={`/admin/user/${user.user_no}`}
                            className="block text-theme-h-1 dark:text-theme-f-8 hover:underline"
                          >
                            {user.user_name}
                          </Link>
                          <div className="flex gap-2 items-center">
                            <div className="text-xs text-theme-5 dark:text-theme-d-c">
                              {dateUtil.setDate(
                                user.created_at,
                                "YYYY.MM.DD HH:mm",
                              )}
                            </div>
                            <div className="text-xs text-theme-5 dark:text-theme-d-c">
                              신고수: {user.nickname_reported}
                            </div>
                          </div>
                        </div>
                        <div className="w-full overflow-hidden">
                          {user.user_id}
                        </div>
                      </div>
                    );
                  })}
                </>
              ) : (
                <div className="h-16 text-base flex justify-center items-center text-center">
                  유저가 없습니다.
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="w-full flex justify-center mt-6">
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
