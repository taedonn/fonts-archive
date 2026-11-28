import { countLimit } from "@/libs/constants";
import prisma from "../libs/prisma";
import { IFont } from "../types/commTypes";

/**
 * 폰트 수 조회
 * @param {string} search
 * @returns {Promise<number>}
 */
export async function FetchFontsLength(search: string): Promise<number> {
  const fonts = await prisma.fonts.findMany({
    select: { code: true },
    where: {
      OR: [
        {name: { contains: search }},
        {font_family: { contains: search }},
      ]
    },
  });
  const count = Number(fonts.length) % countLimit > 0 ? Math.floor(Number(fonts.length)/countLimit) + 1 : Math.floor(Number(fonts.length)/countLimit);
  return count;
}

/**
 * 폰트 목록 조회
 * @param {number} page
 * @param {string} filter
 * @param {string} search
 * @returns {Promise<IFont[]>}
 */
export async function FetchFonts(page: number, filter: string, search: string): Promise<IFont[]> {
  const fonts = await prisma.fonts.findMany({
    where: {
      OR: [
        {name: { contains: search }},
        {font_family: { contains: search }},
      ]
    },
    orderBy: filter === "date"
      ? [{code: "desc"}]
      : filter === "name"
        ? [{name: "asc"}, {code: "desc"}]
        : filter === "view"
          ? [{view: "desc"}, {code: "desc"}]
          : [{like: "desc"}, {code: "desc"}],
    skip: (Number(page) - 1) * countLimit,
    take: countLimit, // 가져오는 데이터 수
  });
  return fonts;
}

/**
 * 특정 폰트 조회
 * @param {number} code
 * @returns {Promise<IFont | null>}
 */
export async function FetchFont(code: number): Promise<IFont | null> {
  const font = await prisma.fonts.findUnique({
    where: { code: code }
  });
  return font;
}

/**
 * 모든 폰트 조회
 * @returns {Promise<{ font_family: string }[]>}
 */
export async function FetchAllFonts(): Promise<{ font_family: string }[]> {
  const fonts = await prisma.fonts.findMany({
    select: { font_family: true },
    where: { show_type: true }
  });
  return fonts;
}

/**
 * 폰트 정보 상세 조회
 * @param {string} font_family
 * @returns {Promise<any>}
 */
export async function FetchFontDetail(font_family: string): Promise<any> {
  const fonts = await prisma.fonts.findMany({
    where: {
      font_family: font_family,
      show_type: true,
    },
    include: {
      liked_user: true,
      comments: {
        include: { reports: true },
        orderBy: [
          { bundle_id: "desc" },
          { bundle_order: "asc" },
          { comment_id: "desc" }
        ]
      },
    },
  })
  return fonts;
}