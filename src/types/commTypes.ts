/**
 * =====================================================================
 *  공통 API 요청 인터페이스
 * =====================================================================
 */
export interface IFetchRes {
  ok: boolean;
  msg: string;
  err?: unknown;
}

/**
 * =====================================================================
 *  useSession 고객정보 인터페이스
 * =====================================================================
 */
export interface ISessionUser {
  id: number;
  name: string;
  email: string;
  image: string;
  public_img: string;
  provider: string;
  protected: boolean;
  auth?: string;
}

/**
 * =====================================================================
 *  폰트 조회 인터페이스
 * =====================================================================
 */
export interface IFont {
  code: number;
  name: string;
  lang: string;
  date: string;
  view: number;
  font_family: string;
  font_type: string;
  font_weight: string;
  source: string;
  source_link: string;
  github_link: string;
  cdn_css: string;
  cdn_link: string;
  cdn_import: string;
  cdn_font_face: string;
  cdn_url: string;
  license_print: string;
  license_web: string;
  license_video: string;
  license_package: string;
  license_embed: string;
  license_bici: string;
  license_ofl: string;
  license_purpose: string;
  license_source: string;
  license: string;
  created_at: Date;
  like: number;
  show_type: boolean;
  updated_at: Date;
}

/**
 * =====================================================================
 *  댓글 조회 인터페이스
 * =====================================================================
 */
export interface IComment {
  font_id: number;
  font_name: string;
  font_family: string;
  user_id: number;
  user_name: string;
  user_email: string;
  user_auth: string;
  user_image: string;
  user_privacy: boolean;
  comment: string;
  depth: number;
  bundle_id: number;
  bundle_order: number;
  reported_politics: number;
  reported_swearing: number;
  reported_etc: number;
  is_deleted: boolean;
  created_at: Date;
  updated_at: Date;
  comment_id: number;
  deleted_at: Date;
  is_deleted_with_reply: boolean;
  is_deleted_by_reports: boolean;
}

/**
 * =====================================================================
 *  문의사항 조회 인터페이스
 * =====================================================================
 */
export interface IIssue {
  issue_id: number;
  issue_title: string;
  issue_email: string;
  issue_content: string;
  issue_reply: string;
  issue_type: string;
  issue_img_length: number;
  issue_img_1: string;
  issue_img_2: string;
  issue_img_3: string;
  issue_img_4: string;
  issue_img_5: string;
  issue_closed: boolean;
  issue_closed_type: string;
  issue_closed_at: Date;
  issue_created_at: Date;
}

/**
 * =====================================================================
 *  공지사항 조회 인터페이스
 * =====================================================================
 */
export interface INotice {
  notice_id: number;
  notice_type: string;
  notice_title: string;
  notice_content: string;
  notice_show_type: boolean;
  notice_created_at: Date;
  notice_updated_at: Date;
}

/**
 * =====================================================================
 *  고객정보 조회 인터페이스
 * =====================================================================
 */
export interface IUser {
  user_no: number;
  user_name: string;
  user_id: string;
  user_pw: string;
  user_email_token: string;
  user_email_confirm: boolean;
  auth: string;
  created_at: Date;
  nickname_reported: number;
  profile_img: string;
  protected: boolean;
  public_img: string;
  updated_at: Date;
}

/**
 * =====================================================================
 *  OAuth 고객정보 조회 인터페이스
 * =====================================================================
 */
export interface IOAuthUser {
  user_no: number;
  user_name: string;
  user_id: string;
  auth: string;
  protected: boolean;
  public_img: string;
}