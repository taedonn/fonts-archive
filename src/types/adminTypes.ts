/**
 * =====================================================================
 *  관리자 권한으로 폰트 추가 API 인터페이스
 * =====================================================================
 */
export interface IAdminAddFontReq {
  name: string;
  lang: string;
  date: string;
  font_family: string;
  font_type: string;
  font_weight: string;
  source: string;
  source_link: string;
  download_link: string;
  cdn_css: string;
  cdn_link: string;
  cdn_import: string;
  cdn_font_face: string;
  cdn_url: string;
  license: string;
  license_text: string;
}

/**
 * =====================================================================
 *  관리자 권한으로 폰트 수정 API 인터페이스
 * =====================================================================
 */
export interface IAdminEditFontReq {
  id: string;
  name: string;
  lang: string;
  date: string;
  font_family: string;
  font_type: string;
  font_weight: string;
  source: string;
  source_link: string;
  download_link: string;
  cdn_css: string;
  cdn_link: string;
  cdn_import: string;
  cdn_font_face: string;
  cdn_url: string;
  license: string;
  license_text: string;
  show_type: boolean;
}

/**
 * =====================================================================
 *  관리자 권한으로 폰트 목록 조회 API 인터페이스
 * =====================================================================
 */
export interface IAdminSearchFontsReq {
  keyword: string;
}
export interface IAdminSearchFontsRes extends IFetchRes {
  fonts: IFont[];
}
