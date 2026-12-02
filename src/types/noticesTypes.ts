/**
 * =====================================================================
 *  공지사항 목록 조회 API 인터페이스
 * =====================================================================
 */
export interface ISearchNoticesReq {
  text: string;
}
export interface ISearchNoticesRes extends IFetchRes {
  notices: INotice[];
}