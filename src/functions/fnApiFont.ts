import { ISearchFontsByGroupReq, ISearchFontsByGroupRes, ISearchFontsByKeywordReq, ISearchFontsByKeywordRes, ISearchFontsReq, ISearchFontsRes, IUpdateViewReq } from "@/types/fontTypes";
import commUtil from "@/utils/commUtil";

/**
 * 폰트 목록 조회 API
 * @param {IUpdateViewReq} params
 * @returns {Promise<IFetchRes>}
 */
export const searchFonts = async (params: ISearchFontsReq): Promise<ISearchFontsRes> => {
  const res = await fetch("/api/font/searchFonts", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}

/**
 * 키워드로 폰트 목록 조회
 * @param {ISearchFontsByKeywordReq} params
 * @returns {Promise<ISearchFontsByKeywordRes>}
 */
export const searchFontsByKeyword = async (params: ISearchFontsByKeywordReq): Promise<ISearchFontsByKeywordRes> => {
  const queryString = commUtil.objectToQueryString(params);
  const res = await fetch("/api/font/searchFontsByKeyword" + queryString, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });
  return await res.json();
}

/**
 * 제조사별로 폰트 목록 조회
 * @param {ISearchFontsByGroupReq} params
 * @returns {Promise<ISearchFontsByGroupRes>}
 */
export const searchFontsByGroup = async (params: ISearchFontsByGroupReq): Promise<ISearchFontsByGroupRes> => {
  const queryString = commUtil.objectToQueryString(params);
  const res = await fetch("/api/font/searchFontsByGroup" + queryString, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });
  return await res.json();
}

/**
 * 폰트 조회수 업데이트
 * @param {IUpdateViewReq} params
 * @returns {Promise<IFetchRes>}
 */
export const updateView = async (params: IUpdateViewReq): Promise<IFetchRes> => {
  const res = await fetch("/api/font/updateView", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}