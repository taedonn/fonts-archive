import { objectToQueryString } from "@/libs/common";
import { IFetchRes } from "@/types/commTypes";
import { ISearchFontsByGroupReq, ISearchFontsByGroupRes, ISearchFontsByKeywordReq, ISearchFontsByKeywordRes, IUpdateViewReq } from "@/types/fontTypes";

/**
 * 키워드로 폰트 목록 조회
 * @param {ISearchFontsByKeywordReq} params
 * @returns {Promise<ISearchFontsByKeywordRes>}
 */
export const searchFontsByKeyword = async (params: ISearchFontsByKeywordReq): Promise<ISearchFontsByKeywordRes> => {
  const queryString = objectToQueryString(params);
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
  const queryString = objectToQueryString(params);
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