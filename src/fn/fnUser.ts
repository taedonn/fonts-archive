import { countLimit } from "@/libs/constants";
import prisma from "@/libs/prisma";
import { IUser } from "@/types/commTypes";

/**
 * 고객 수 조회
 * @param {string} search
 * @returns {Promise<number>}
 */
export async function FetchUsersLength(search: string): Promise<number> {
  const users = await prisma.fontsUser.findMany({
    select: { user_no: true },
    where: {
      OR: [
        {user_id: { contains: search }},
        {user_name: { contains: search }},
      ]
    },
  });
  const count = Number(users.length) % countLimit > 0 ? Math.floor(Number(users.length)/countLimit) + 1 : Math.floor(Number(users.length)/countLimit);
  return count;
}

/**
 * 고객 목록 조회
 * @param {number} page
 * @param {string} filter
 * @param {string} search
 * @returns {Promise<IUser[]>}
 */
export async function FetchUsers(page: number, filter: string, search: string): Promise<IUser[]> {
  const users = await prisma.fontsUser.findMany({
    where: {
      OR: [
        {user_id: { contains: search }},
        {user_name: { contains: search }},
      ]
    },
    orderBy: filter === "date"
      ? [{user_no: "desc"}]
      : filter === "name"
        ? [{user_name: "asc"}, {user_id: "desc"}]
        : [{nickname_reported: "desc"}, {user_id: "asc"}],
    skip: (Number(page) - 1) * countLimit,
    take: countLimit, // 가져오는 데이터 수
  });
  return users;
}

/**
 * 고객 정보 조회
 * @param {number} userNo
 * @returns {Promise<IUser | null>}
 */
export async function FetchUser(userNo: number): Promise<IUser | null> {
  const user = await prisma.fontsUser.findUnique({
    where: { user_no: Number(userNo) }
  });
  return user;
}