"use client";

import { onMouseDown, onMouseOut, onMouseUp } from "@/libs/common";
import AdSense from "@/modules/adSense";
import SearchInput from "@/modules/searchInput";
import DeleteCommentModal from "@/modules/user/deleteCommentModal";
import dateUtil from "@/utils/dateUtil";
import { Pagination } from "@mui/material";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface IProps {
  count: number;
  comments: IComment[];
  page: number;
  filter: string;
  search: string;
}

export default function UserCommentsPage(props: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const { count, comments, page, filter, search } = props;
  // router
  const router = useRouter();

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [fontId, setFontId] = useState<number>(0);
  const [commentId, setCommentId] = useState<number>(0);
  const [bundleId, setBundleId] = useState<number>(0);
  const [deleteModalDisplay, setDeleteModalDisplay] = useState<boolean>(false);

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
      `/user/comments${value === 1 ? "" : `?page=${value}`}${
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
      `/user/comments${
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
      `/user/comments${filter === "date" ? "" : `?filter=${filter}`}${
        input.value === ""
          ? ""
          : `${page === 1 && filter === "date" ? "?" : "&"}search=${
              input.value
            }`
      }`,
    );
  };

  /**
   * 댓글 삭제 모달창 노출 이벤트 핸들러
   * @param {React.MouseEvent<HTMLButtonElement>} e
   * @returns {void}
   */
  const deleteCommentModalOpen = (
    e: React.MouseEvent<HTMLButtonElement>,
  ): void => {
    setDeleteModalDisplay(true);
    setFontId(Number(e.currentTarget.dataset.font));
    setCommentId(Number(e.currentTarget.dataset.comment));
    setBundleId(Number(e.currentTarget.dataset.bundle));
  };

  /**
   * 댓글 삭제 모달창 비노출 이벤트 핸들러
   * @returns {void}
   */
  const deleteCommentModalClose = (): void => {
    setDeleteModalDisplay(false);
  };

  return (
    <>
      {/* 댓글 삭제 모달 */}
      <DeleteCommentModal
        display={deleteModalDisplay}
        close={deleteCommentModalClose}
        font_id={fontId}
        comment_id={commentId}
        bundle_id={bundleId}
      />

      <form
        onSubmit={(e) => e.preventDefault()}
        className="w-full px-4 flex flex-col justify-center items-center text-theme-2 dark:text-theme-w"
      >
        <div className="w-full md:w-182 flex flex-col justify-center my-16 lg:my-24 mt-8 lg:mt-16">
          <h2 className="text-2xl font-bold mb-6">내 댓글 목록</h2>
          <div className="flex items-center mb-10">
            <SearchInput
              id="search"
              placeholder="폰트/댓글"
              value={search}
              color="light"
            />
            <button onClick={handleSearchClick} className="hidden">
              검색
            </button>
          </div>
          <div className="w-full flex">
            <AdSense
              pc={{
                style: "display: inline-block; width: 728px; height: 90px;",
                client: "ca-pub-7819549426971576",
                slot: "3707368535",
              }}
              mobile={{
                style: "display: inline-block; width: 300px; height: 100px;",
                client: "ca-pub-7819549426971576",
                slot: "1032069893",
              }}
              marginBottom={1}
            />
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
          </div>
          <div className="w-full">
            <div className="w-full text-sm">
              <div className="flex flex-col gap-3">
                {comments && comments.length > 0 ? (
                  <>
                    {comments.map((comment: IComment) => {
                      return (
                        <div
                          key={comment.comment_id}
                          className="px-6 py-4 relative rounded-lg bg-theme-f dark:bg-theme-d-3"
                        >
                          <div className="flex tlg:flex-col lg:items-center gap-2 mb-2">
                            <Link
                              href={`/post/${comment.font_family.replaceAll(
                                " ",
                                "+",
                              )}`}
                              className="block text-theme-h-1 dark:text-theme-f-8 hover:underline"
                            >
                              {comment.font_name}
                            </Link>
                            <div className="flex gap-2 items-center">
                              <div className="text-xs text-theme-5 dark:text-theme-d-c">
                                {dateUtil.setDate(
                                  comment.created_at,
                                  "YYYY.MM.DD HH:mm",
                                )}
                              </div>
                              <div className="text-xs text-theme-5 dark:text-theme-d-c">
                                신고수:{" "}
                                {comment.reported_politics +
                                  comment.reported_swearing +
                                  comment.reported_etc}
                              </div>
                            </div>
                          </div>
                          <div className="pr-10">
                            <Link
                              href={`/post/${comment.font_family.replaceAll(
                                " ",
                                "+",
                              )}#c${comment.comment_id}`}
                              className="ellipsed-text w-full hover:underline"
                            >
                              {comment.comment}
                            </Link>
                          </div>
                          <button
                            onClick={deleteCommentModalOpen}
                            data-font={comment.font_id}
                            data-comment={comment.comment_id}
                            data-bundle={comment.bundle_id}
                            className="group absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex justify-center items-center hover:bg-theme-e hover:dark:bg-theme-d-4"
                          >
                            <i className="text-base fa-regular fa-trash-can"></i>
                          </button>
                        </div>
                      );
                    })}
                  </>
                ) : (
                  <div className="h-16 text-base flex justify-center items-center text-center">
                    댓글이 없습니다.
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
          <div className="w-full flex">
            <AdSense
              pc={{
                style: "display: inline-block; width: 728px; height: 90px;",
                client: "ca-pub-7819549426971576",
                slot: "3707368535",
              }}
              mobile={{
                style: "display: inline-block; width: 300px; height: 100px;",
                client: "ca-pub-7819549426971576",
                slot: "1032069893",
              }}
              marginTop={2}
            />
          </div>
        </div>
      </form>
    </>
  );
}
