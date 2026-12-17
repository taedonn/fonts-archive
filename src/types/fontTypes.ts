import type { Prisma } from '@/generated/prisma/client';

/**
 * =====================================================================
 *  폰트 목록 조회 API 인터페이스
 * =====================================================================
 */
export interface ISearchFontsReq {
  user_id: string;
  id: string;
  license: string;
  lang: string;
  type: string;
  sort: string;
  searchword: string;
  filter: string;
}
export interface ISearchFontsRes extends IFetchRes {
  fonts: ISearchFontsData[];
  nextId?: number | null;
  sort?: Prisma.fontsOrderByWithRelationInput[] | null;
}
export interface ISearchFontsData extends IFont {
  liked_user: ILikedUser[];
}

/**
 * =====================================================================
 *  키워드로 폰트 목록 조회 API 인터페이스
 * =====================================================================
 */
export interface ISearchFontsByKeywordReq {
  keyword: string;
}
export interface ISearchFontsByKeywordRes extends IFetchRes {
  id?: number;
  fonts: IFont[];
}

/**
 * =====================================================================
 *  제조사별로 폰트 목록 조회 API 인터페이스
 * =====================================================================
 */
export interface ISearchFontsByGroupReq {
  name: string;
  source: string;
}
export interface ISearchFontsByGroupRes extends IFetchRes {
  fonts: IFont[];
}

/**
 * =====================================================================
 *  폰트 상세정보 조회 API 인터페이스
 * =====================================================================
 */
export interface ISearchFontDetailFonts extends IFont {
  liked_user: ILikedUser[];
  comments: ISearchFontDetailComments[];
}
export type IPublicReport = Pick<IReport, "report_id" | "comment_id" | "reported_user_id">;
export interface ISearchFontDetailComments extends IComment {
  reports: IPublicReport[];
}

/**
 * =====================================================================
 *  폰트 조회수 업데이트 API 인터페이스
 * =====================================================================
 */
export interface IUpdateViewReq {
  code: number;
}