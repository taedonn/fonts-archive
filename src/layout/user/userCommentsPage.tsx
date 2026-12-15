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

/**
 * =====================================================================
 *  상수 선언부
 * =====================================================================
 */
// 정렬 필터
const FILTERS = [
  { value: "date", label: "최신순" },
  { value: "name", label: "이름순" },
];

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
 * =====================================================================
 *  유틸 선언부
 * =====================================================================
 */
/**
 * 내 댓글 목록 URL 생성 (기본값인 항목은 쿼리스트링에서 생략)
 */
const buildUrl = ({
  page = 1,
  filter = "date",
  search = "",
}: {
  page?: number;
  filter?: string;
  search?: string;
}): string => {
  const params = new URLSearchParams();

  if (page !== 1) params.set("page", String(page));
  if (filter !== "date") params.set("filter", filter);
  if (search !== "") params.set("search", search);

  const query = params.toString();

  return `/user/comments${query ? `?${query}` : ""}`;
};

interface IProps {
  count: number;
  comments: IComment[];
  page: number;
  filter: string;
  search: string;
}

export default function UserCommentsPage({
  count,
  comments,
  page,
  filter,
  search,
}: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const router = useRouter();

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [deleteModal, setDeleteModal] = useState({
    display: false,
    fontId: 0,
    commentId: 0,
    bundleId: 0,
  });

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
    <>
      {/* 댓글 삭제 모달 */}
      <DeleteCommentModal
        display={deleteModal.display}
        close={() => setDeleteModal((prev) => ({ ...prev, display: false }))}
        font_id={deleteModal.fontId}
        comment_id={deleteModal.commentId}
        bundle_id={deleteModal.bundleId}
      />

      <form
        onSubmit={handleSearchSubmit}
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
            {/* Enter 입력 시 폼 제출을 위한 숨김 버튼 */}
            <button type="submit" tabIndex={-1} className="hidden">
              검색
            </button>
          </div>
          <div className="w-full flex">
            <AdSense pc={AD_PC} mobile={AD_MOBILE} marginBottom={1} />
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
                {comments && comments.length > 0 ? (
                  comments.map((comment) => {
                    const postUrl = `/post/${comment.font_family.replaceAll(
                      " ",
                      "+",
                    )}`;

                    return (
                      <div
                        key={comment.comment_id}
                        className="px-6 py-4 relative rounded-lg bg-theme-f dark:bg-theme-d-3"
                      >
                        <div className="flex tlg:flex-col lg:items-center gap-2 mb-2">
                          <Link
                            href={postUrl}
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
                            href={`${postUrl}#c${comment.comment_id}`}
                            className="ellipsed-text w-full hover:underline"
                          >
                            {comment.comment}
                          </Link>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteModal({
                              display: true,
                              fontId: Number(comment.font_id),
                              commentId: Number(comment.comment_id),
                              bundleId: Number(comment.bundle_id),
                            })
                          }
                          aria-label="댓글 삭제"
                          className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex justify-center items-center hover:bg-theme-e hover:dark:bg-theme-d-4"
                        >
                          <i className="text-base fa-regular fa-trash-can"></i>
                        </button>
                      </div>
                    );
                  })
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
              page={page}
              onChange={handlePageChange}
              shape="rounded"
            />
          </div>
          <div className="w-full flex">
            <AdSense pc={AD_PC} mobile={AD_MOBILE} marginTop={2} />
          </div>
        </div>
      </form>
    </>
  );
}
