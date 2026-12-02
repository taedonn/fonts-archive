import { ISearchFontDetailComments } from "./fontTypes";

/**
 * =====================================================================
 *  유저 알림 조회 API 인터페이스
 * =====================================================================
 */
export interface ISearchUserAlertsReq {
  id: string;
  user_id: number;
  user_auth?: string;
  user_email: string;
  admin: "true" | "false";
}
export interface ISearchUserAlertsRes extends IFetchRes {
  alerts: IAlert[];
  nextId?: number;
}

/**
 * =====================================================================
 *  모든 알림 "읽음 표시"로 변경 API 인터페이스
 * =====================================================================
 */
export interface IMarkAllAlertsAsReadReq {
  recipent_email: string;
  recipent_auth: string;
}

/**
 * =====================================================================
 *  특정 알림 "읽음 표시"로 변경 API 인터페이스
 * =====================================================================
 */
export interface IMarkAlertAsReadReq {
  alert_id: string;
}

/**
 * =====================================================================
 *  좋아요 업데이트 API 인터페이스
 * =====================================================================
 */
export interface IUpdateLikesReq {
  code: string;
  id: string;
  email: string;
  provider: string;
}
export interface IUpdateLikesRes extends IFetchRes {
  num: number;
  like: boolean;
}

/**
 * =====================================================================
 *  댓글 신고 API 인터페이스
 * =====================================================================
 */
export interface IReportCommentReq {
  font_id: number;
  user_id: number;
  comment_id: number;
  comment_user_no: number;
  report_nickname: boolean;
  report_politics: boolean;
  report_swearing: boolean;
  report_etc: boolean;
  report_text: string;
}
export interface IReportCommentRes extends IFetchRes {
  comments: ISearchFontDetailComments[];
}

/**
 * =====================================================================
 *  회원 탈퇴 API 인터페이스
 * =====================================================================
 */
export interface IDeleteUserInfoReq {
  user_no: number;
  file_name: string;
}

/**
 * =====================================================================
 *  관리자 권한으로 댓글 삭제 API 인터페이스
 * =====================================================================
 */
export interface IDeleteCommentByAdminReq {
  font_id: number;
  comment_id: number;
  bundle_id: number;
}

/**
 * =====================================================================
 *  댓글 삭제 API 인터페이스
 * =====================================================================
 */
export interface IDeleteCommentReq {
  font_id: number;
  comment_id: number;
  bundle_id: number;
}

/**
 * =====================================================================
 *  댓글 생성 API 인터페이스
 * =====================================================================
 */
export interface ICreateCommentReq {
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
}
export interface ICreateCommentRes extends IFetchRes {
  comments: ISearchFontDetailComments[];
}

/**
 * =====================================================================
 *  댓글 수정 API 인터페이스
 * =====================================================================
 */
export interface IUpdateCommentReq {
  font_id: number;
  comment_id: number;
  comment: string;
}
export interface IUpdateCommentRes extends IFetchRes {
  comments: ISearchFontDetailComments[];
}

/**
 * =====================================================================
 *  답글 생성 API 인터페이스
 * =====================================================================
 */
export interface ICreateReplyReq {
  font_id: number;
  font_name: string;
  font_family: string;
  user_id: number;
  user_name: string;
  user_email: string;
  user_auth: string;
  user_image: string;
  user_privacy: boolean;
  recipent_email: string;
  recipent_auth: string;
  comment_id: number;
  comment: string;
  bundle_id: number;
}
export interface ICreateReplyRes extends IFetchRes {
  comments: ISearchFontDetailComments[];
}

/**
 * =====================================================================
 *  비밀번호 비교 API 인터페이스
 * =====================================================================
 */
export interface IComparePwReq {
  id: string;
  pw: string;
  auth: string;
}
export interface IComparePwRes extends IFetchRes {
  compare: boolean;
}

/**
 * =====================================================================
 *  비밀번호 변경 API 인터페이스
 * =====================================================================
 */
export interface IUpdatePwReq {
  id: string;
  pw: string;
  auth: string;
}

/**
 * =====================================================================
 *  이메일 검증 API 인터페이스
 * =====================================================================
 */
export interface IValidateEmailReq {
  email_token: string;
}
