"use client";

import { onMouseDown, onMouseOut, onMouseUp } from "@/libs/common";
import { ADMIN_COMMENT_FILTERS } from "@/libs/constants";
import SearchInput from "@/modules/searchInput";
import DeleteCommentModal from "@/modules/user/deleteCommentModal";
import dateUtil from "@/utils/dateUtil";
import { Pagination } from "@mui/material";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

/**
 * 목록 주소 생성 (기본값인 1페이지 / 최신순 / 검색어 없음은 생략)
 * @param {string} pathname
 */
const buildUrl = (
  pathname: string,
  {
    page = 1,
    filter = "date",
    search = "",
  }: {
    page?: number;
    filter?: string;
    search?: string;
  },
): string => {
  const query = new URLSearchParams();
  if (page !== 1) query.set("page", String(page));
  if (filter !== "date") query.set("filter", filter);
  if (search !== "") query.set("search", search);

  const queryString = query.toString();
  return queryString ? `${pathname}?${queryString}` : pathname;
};

/**
 * 항목 컴포넌트
 */
interface ICommentItemProps {
  comment: IComment;
  onDelete: (comment: IComment) => void;
}

function CommentItem({ comment, onDelete }: ICommentItemProps) {
  const postHref = `/post/${comment.font_family.replaceAll(" ", "+")}`;
  // 신고 수 합계
  const reportCount =
    comment.reported_politics +
    comment.reported_swearing +
    comment.reported_etc;

  return (
    <div className="px-6 py-4 relative rounded-lg bg-theme-f dark:bg-theme-d-3">
      <div className="flex tlg:flex-col lg:items-center gap-2 mb-2">
        <div className="flex gap-1">
          <Link
            href={postHref}
            className="block text-theme-h-1 dark:text-theme-f-8 hover:underline"
          >
            {comment.font_name}
          </Link>
          <Link
            href={`/admin/user/list?search=${encodeURIComponent(comment.user_name)}`}
            className="block text-theme-h-1 dark:text-theme-f-8 hover:underline"
          >
            [{comment.user_name}]
          </Link>
        </div>
        <div className="flex gap-2 items-center">
          <div className="text-xs text-theme-5 dark:text-theme-d-c">
            {dateUtil.setDate(comment.created_at, "YYYY.MM.DD HH:mm")}
          </div>
          <div className="text-xs text-theme-5 dark:text-theme-d-c">
            신고수: {reportCount}
          </div>
        </div>
      </div>
      <div className="pr-10">
        <Link
          href={`${postHref}#c${comment.comment_id}`}
          className="ellipsed-text w-full hover:underline"
        >
          {comment.comment}
        </Link>
      </div>
      <button
        type="button"
        aria-label="댓글 삭제"
        onClick={() => onDelete(comment)}
        className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex justify-center items-center hover:bg-theme-e hover:dark:bg-theme-d-4"
      >
        <i className="text-base fa-regular fa-trash-can"></i>
      </button>
    </div>
  );
}

/**
 * 메인 컴포넌트
 */
interface IProps {
  count: number;
  comments: IComment[];
  page: number;
  filter: string;
  search: string;
}

export default function AdminCommentPage({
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
  const pathname = usePathname();

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  // 삭제할 댓글 정보 (모달이 닫히는 애니메이션 동안 값이 유지되도록 닫아도 비우지 않음)
  const [deleteTarget, setDeleteTarget] = useState({
    fontId: 0,
    commentId: 0,
    bundleId: 0,
  });
  const [deleteModalDisplay, setDeleteModalDisplay] = useState<boolean>(false);

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 현재 조건에 바뀐 값만 덮어써서 목록 이동 (조건이 바뀌면 1페이지부터)
   */
  const navigate = (
    params: Partial<{
      page?: number;
      filter?: string;
      search?: string;
    }>,
  ): void => {
    router.push(buildUrl(pathname, { page: 1, filter, search, ...params }));
  };

  /**
   * 페이지 변경 이벤트 핸들러
   */
  const handlePageChange = (
    e: React.ChangeEvent<unknown>,
    value: number,
  ): void => {
    navigate({ page: value });
  };

  /**
   * 검색 이벤트 핸들러
   */
  const handleSearch = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();

    const input = e.currentTarget.elements.namedItem(
      "search",
    ) as HTMLInputElement | null;
    navigate({ search: input?.value ?? "" });
  };

  /**
   * 댓글 삭제 모달창 열기
   */
  const deleteCommentModalOpen = (comment: IComment): void => {
    setDeleteTarget({
      fontId: comment.font_id,
      commentId: comment.comment_id,
      bundleId: comment.bundle_id,
    });
    setDeleteModalDisplay(true);
  };

  /**
   * 댓글 삭제 모달창 닫기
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
        font_id={deleteTarget.fontId}
        comment_id={deleteTarget.commentId}
        bundle_id={deleteTarget.bundleId}
        admin
      />

      {/* 메인 */}
      <div className="w-full px-4 flex flex-col justify-center items-center text-theme-2 dark:text-theme-w">
        <div className="w-180 tmd:w-full flex flex-col justify-center items-start my-16 lg:my-24 mt-8 lg:mt-16">
          <h2 className="text-2xl font-bold mb-6">댓글 목록</h2>

          {/* 검색 (Enter 입력 시 숨겨진 제출 버튼으로 제출됨) */}
          <form onSubmit={handleSearch} className="flex items-center mb-10">
            <SearchInput
              id="search"
              placeholder="폰트/댓글"
              value={search}
              color="light"
            />
            <button type="submit" className="hidden">
              검색
            </button>
          </form>

          {/* 정렬 */}
          <div className="flex items-center gap-1.5 mb-4">
            {ADMIN_COMMENT_FILTERS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                onClick={() => navigate({ filter: value })}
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

          {/* 댓글 목록 */}
          <div className="w-full">
            <div className="w-full text-sm">
              <div className="flex flex-col gap-3">
                {comments && comments.length > 0 ? (
                  comments.map((comment) => (
                    <CommentItem
                      key={comment.comment_id}
                      comment={comment}
                      onDelete={deleteCommentModalOpen}
                    />
                  ))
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
        </div>
      </div>
    </>
  );
}
