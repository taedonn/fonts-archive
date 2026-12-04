import { IAdminAddFontReq, IAdminEditFontReq, IAdminSearchFontsReq, IAdminSearchFontsRes } from "@/types/adminTypes";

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