import { countLimit } from "@/libs/constants";
import prisma from "@/libs/prisma";

/**
 * 관리자 페이지 내에서 댓글 수 조회
 * @param {string} search
 * @returns {Promise<number>}
 */
export async function FetchAdminCommentsLength(search: string): Promise<number> {
  const comments = await prisma.fontsComment.findMany({
    select: { comment_id: true },
    where: {
      is_deleted: false,
      is_deleted_with_reply: false,
      is_deleted_by_reports: false,
      OR: [
        {font_name: { contains: search }},
        {comment: { contains: search }}
      ]
    },
  });
  const count = Number(comments.length) % countLimit > 0 ? Math.floor(Number(comments.length)/countLimit) + 1 : Math.floor(Number(comments.length)/countLimit);
  return count;
}

/**
 * 관리자 페이지 내에서 댓글 목록 조회
 * @param {number} page
 * @param {string} filter
 * @param {string} search
 * @returns {Promise<IComment[]>}
 */
export async function FetchAdminComments(page: number, filter: string, search: string): Promise<IComment[]> {
  const comments = await prisma.fontsComment.findMany({
    where: {
      is_deleted: false,
      is_deleted_with_reply: false,
      is_deleted_by_reports: false,
      OR: [
        {font_name: { contains: search }},
        {comment: { contains: search }}
      ]
    },
    orderBy: filter === "date"
      ? [{comment_id: "desc"}]
      : [{font_name: "asc"}, {comment_id: "desc"}],
    skip: (Number(page) - 1) * countLimit,
    take: countLimit,
  });
  return comments;
}