import { objectToQueryString } from "@/libs/common";
import { IFetchRes } from "@/types/commTypes";
import { IMarkAlertAsReadReq, IMarkAllAlertsAsReadReq, ISearchUserAlertsReq, ISearchUserAlertsRes, IUpdateLikesReq, IUpdateLikesRes } from "@/types/userTypes";

/**
 * 유저 알림 조회
 * @param {ISearchUserAlertsReq} params
 * @returns {Promise<ISearchUserAlertsRes>}
 */
export const searchUserAlerts = async (params: ISearchUserAlertsReq): Promise<ISearchUserAlertsRes> => {
  const queryString = objectToQueryString(params);
  const res = await fetch("/api/user/searchUserAlerts" + queryString, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });
  return await res.json();
}

/**
 * 모든 알림 "읽음 표시"로 변경 API
 * @param {IMarkAllAlertsAsReadReq} params
 * @returns {Promise<IFetchRes>}
 */
export const markAllAlertsAsRead = async (params: IMarkAllAlertsAsReadReq): Promise<IFetchRes> => {
  const res = await fetch("/api/user/markAllAlertsAsRead", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}

/**
 * 특정 알림 "읽음 표시"로 변경 API
 * @param {IMarkAlertAsReadReq} params
 * @returns {Promise<IFetchRes>}
 */
export const markAlertAsRead = async (params: IMarkAlertAsReadReq): Promise<IFetchRes> => {
  const res = await fetch("/api/user/markAlertAsRead", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}

/**
 * 좋아요 업데이트 API
 * @param {IRemoveLikesReq} params
 * @returns {Promise<IRemoveLikesRes>}
 */
export const updateLikes = async (params: IUpdateLikesReq): Promise<IUpdateLikesRes> => {
  const res = await fetch("/api/user/updateLikes", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}