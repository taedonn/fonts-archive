import { alerts } from "@/libs/global";
import { IFetchRes } from "./commTypes";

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
  alerts: alerts[];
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
