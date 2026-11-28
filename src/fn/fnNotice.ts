import { countLimit } from "@/libs/constants";
import prisma from "@/libs/prisma";
import { INotice } from "@/types/commTypes";

/**
 * 관리자 페이지 내에서 공지사항 수 조회
 * @param {string} search
 * @returns {Promise<number>}
 */
export async function FetchAdminNoticesLength(search: string): Promise<number> {
  const notices = await prisma.fontsNotice.findMany({
    select: { notice_id: true },
    where: {
      OR: [
        {notice_title: { contains: search }},
        {notice_content: { contains: search }},
      ]
    },
  });
  const count = Number(notices.length) % countLimit > 0 ? Math.floor(Number(notices.length)/countLimit) + 1 : Math.floor(Number(notices.length)/countLimit);
  return count;
}

/**
 * 관리자 페이지 내에서 공지사항 목록 조회
 * @param {number} page
 * @param {string} filter
 * @param {string} search
 * @returns {Promise<INotice[]>}
 */
export async function FetchAdminNotices(page: number, filter: string, search: string): Promise<INotice[]> {
  const list = await prisma.fontsNotice.findMany({
    where: {
      notice_type: filter === "all"
        ? { contains: "" }
        : filter,
      OR: [
        {notice_title: { contains: search }},
        {notice_content: { contains: search }},
      ]
    },
    orderBy: [{notice_id: "desc"}],
    skip: (Number(page) - 1) * countLimit,
    take: countLimit,
  });
  return list;
}

/**
 * 관리자 페이지 내에서 특정 공지사항 조회
 * @param {number} noticeId
 * @returns {Promise<INotice | null>}
 */
export async function FetchAdminNotice(noticeId: number): Promise<INotice | null> {
  const notice = await prisma.fontsNotice.findUnique({
    where: { notice_id: Number(noticeId) }
  });
  return notice;
}

/**
 * 공지사항 전체 조회
 * @returns {Promise<INotice[]>}
 */
export async function FetchAllNotices(): Promise<INotice[]> {
  const notices = await prisma.fontsNotice.findMany({
    where: { notice_show_type: true },
    orderBy: { notice_id: "desc" },
  });
  return notices;
}