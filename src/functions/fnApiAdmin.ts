import { IAdminAddFontReq, IAdminAddNoticeReq, IAdminEditFontReq, IAdminEditNoticeReq, IAdminReplyIssueReq, IAdminSearchFontsReq, IAdminSearchFontsRes, IAdminUpdateUserInfoReq } from "@/types/adminTypes";

/**
 * 관리자 권한으로 폰트 추가 API
 * @param {IAdminAddFontReq} params
 * @returns {Promise<IFetchRes>}
 */
export const adminAddFont = async (params: IAdminAddFontReq): Promise<IFetchRes> => {
  const res = await fetch("/api/admin/addFont", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}

/**
 * 관리자 권한으로 폰트 수정 API
 * @param {IAdminEditFontReq} params
 * @returns {Promise<IFetchRes>}
 */
export const adminEditFont = async (params: IAdminEditFontReq): Promise<IFetchRes> => {
  const res = await fetch("/api/admin/editFont", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}

/**
 * 관리자 권한으로 폰트 목록 조회 API
 * @param {IAdminSearchFontsReq} params
 * @returns {Promise<IAdminSearchFontsRes>}
 */
export const adminSearchFonts = async (params: IAdminSearchFontsReq): Promise<IAdminSearchFontsRes> => {
  const res = await fetch("/api/admin/searchFonts", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}

/**
 * 관리자 권한으로 문의사항 답변 API
 * @param {IAdminReplyIssueReq} params
 * @returns {Promise<IAdminSearchFontsRes>}
 */
export const adminReplyIssue = async (params: IAdminReplyIssueReq): Promise<IFetchRes> => {
  const res = await fetch("/api/admin/replyIssue", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}

/**
 * 관리자 권한으로 유저 정보 수정 API
 * @param {IAdminReplyIssueReq} params
 * @returns {Promise<IAdminSearchFontsRes>}
 */
export const adminUpdateUserInfo = async (params: IAdminUpdateUserInfoReq): Promise<IFetchRes> => {
  const res = await fetch("/api/admin/updateUserInfo", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}

/**
 * 관리자 권한으로 공지사항 추가 수정 API
 * @param {IAdminReplyIssueReq} params
 * @returns {Promise<IAdminSearchFontsRes>}
 */
export const adminAddNotice = async (params: IAdminAddNoticeReq): Promise<IFetchRes> => {
  const res = await fetch("/api/admin/addNotice", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}

/**
 * 관리자 권한으로 공지사항 수정 수정 API
 * @param {IAdminReplyIssueReq} params
 * @returns {Promise<IAdminSearchFontsRes>}
 */
export const adminEditNotice = async (params: IAdminEditNoticeReq): Promise<IFetchRes> => {
  const res = await fetch("/api/admin/editNotice", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}