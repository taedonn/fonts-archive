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
  count: number;
  fonts: IFont[];
}

export default function AdminFontListPage(props: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const { page, filter, search, count, fonts } = props;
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
      `/admin/font/list${value === 1 ? "" : `?page=${value}`}${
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
      `/admin/font/list${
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
      `/admin/font/list${filter === "date" ? "" : `?filter=${filter}`}${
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
        <h2 className="text-2xl font-bold mb-6">폰트 목록</h2>
        <div className="flex items-center mb-10">
          <SearchInput
            id="search"
            placeholder="폰트 검색"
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
            value="view"
            onMouseDown={(e) => onMouseDown(e, 0.9, true)}
            onMouseUp={onMouseUp}
            onMouseOut={onMouseOut}
            className={`${
              filter === "view"
                ? "bg-theme-h-1 dark:bg-theme-f-8 text-theme-w dark:text-theme-d-2"
                : "text-theme-5 dark:text-theme-d-c hover:text-theme-h-1 hover:dark:text-theme-f-8"
            } w-20 h-9 flex justify-center items-center rounded-lg`}
          >
            조회순
          </button>
          <button
            onClick={handleFilterChange}
            value="like"
            onMouseDown={(e) => onMouseDown(e, 0.9, true)}
            onMouseUp={onMouseUp}
            onMouseOut={onMouseOut}
            className={`${
              filter === "like"
                ? "bg-theme-h-1 dark:bg-theme-f-8 text-theme-w dark:text-theme-d-2"
                : "text-theme-5 dark:text-theme-d-c hover:text-theme-h-1 hover:dark:text-theme-f-8"
            } w-20 h-9 flex justify-center items-center rounded-lg`}
          >
            좋아요순
          </button>
        </div>
        <div className="w-full">
          <div className="w-full text-sm">
            <div className="flex flex-col gap-3">
              {fonts && fonts.length > 0 ? (
                <>
                  {fonts.map((font: IFont) => {
                    return (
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
                            [
                            {font.font_type === "Sans Serif"
                              ? "고딕체"
                              : font.font_type === "Serif"
                                ? "명조체"
                                : font.font_type === "Hand Writing"
                                  ? "손글씨체"
                                  : font.font_type === "Display"
                                    ? "장식체"
                                    : "픽셀체"}
                            ]
                          </div>
                          <div>조회수: {font.view}</div>
                          <div>좋아요수: {font.like}</div>
                        </div>
                      </div>
                    );
                  })}
                </>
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
            page={Number(page)}
            onChange={handlePageChange}
            shape="rounded"
          />
        </div>
      </div>
    </form>
  );
}
