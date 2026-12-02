import { ISearchNoticesReq, ISearchNoticesRes } from "@/types/noticesTypes";

/**
 * 공지사항 목록 조회 API
 * @param {ISearchNoticesReq} params
 * @returns {Promise<ISearchNoticesRes>}
 */
export const searchNotices = async (params: ISearchNoticesReq): Promise<ISearchNoticesRes> => {
  const res = await fetch("/api/notices/searchNotices", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}