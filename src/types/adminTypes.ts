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

/**
 * =====================================================================
 *  관리자 권한으로 문의사항 답변 API 인터페이스
 * =====================================================================
 */
export interface IAdminReplyIssueReq {
  issue_id: number;
  issue_reply: string;
  issue_closed: boolean;
  issue_closed_type?: string;
  email?: string;
  content?: string;
  reply?: string;
}

/**
 * =====================================================================
 *  관리자 권한으로 유저 정보 수정 API 인터페이스
 * =====================================================================
 */
export interface IAdminUpdateUserInfoReq {
  user_no: string;
  profile_img: string;
  user_name: string;
  nickname_reported: string;
  user_pw: string;
  user_email_confirm: boolean;
  user_email_token: string;
}

/**
 * =====================================================================
 *  관리자 권한으로 공지사항 추가 API 인터페이스
 * =====================================================================
 */
export interface IAdminAddNoticeReq {
  notice_type: string;
  notice_title: string;
  notice_content: string;
}

/**
 * =====================================================================
 *  관리자 권한으로 공지사항 수정 API 인터페이스
 * =====================================================================
 */
export interface IAdminEditNoticeReq {
  id: number;
  show_type: boolean;
  created_date: Date;
  updated_date: Date;
  title: string;
  content: string;
}
