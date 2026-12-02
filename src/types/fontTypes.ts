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
export interface ISearchFontDetailComments extends IComment {
  reports: IReport[];
}

/**
 * =====================================================================
 *  폰트 조회수 업데이트 API 인터페이스
 * =====================================================================
 */
export interface IUpdateViewReq {
  code: number;
}