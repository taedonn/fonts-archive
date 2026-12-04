import { objectToQueryString } from "@/libs/common";
import { IComparePwReq, IComparePwRes, ICreateCommentReq, ICreateCommentRes, ICreateReplyReq, ICreateReplyRes, IDeleteCommentByAdminReq, IDeleteCommentReq, IDeleteUserInfoReq, IDeleteUserProfileImgReq, IDeleteUserProfileImgRes, IFindUserPwReq, IMarkAlertAsReadReq, IMarkAllAlertsAsReadReq, IRegisterUserReq, IRegisterUserRes, IRegisterVerifyIdReq, IRegisterVerifyIdRes, IReportCommentReq, IReportCommentRes, ISearchUserAlertsReq, ISearchUserAlertsRes, ISendRegisterVerifyEmailReq, ISendRegisterVerifyEmailRes, IUpdateCommentReq, IUpdateCommentRes, IUpdateLikesReq, IUpdateLikesRes, IUpdatePwReq, IUpdateUserNameReq, IUpdateUserPrivacyReq, IUpdateUserProfileImgReq, IUpdateUserProfileImgRes, IUploadUserProfileImgUrlReq, IUploadUserProfileImgUrlRes, IValidateEmailReq } from "@/types/userTypes";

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

/**
 * 댓글 신고 API
 * @param {IReportCommentReq} params
 * @returns {Promise<IReportCommentRes>}
 */
export const reportComment = async (params: IReportCommentReq): Promise<IReportCommentRes> => {
  const res = await fetch("/api/user/reportComment", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}

/**
 * 회원 탈퇴 API
 * @param {IDeleteUserInfoReq} params
 * @returns {Promise<IFetchRes>}
 */
export const deleteUserInfo = async (params: IDeleteUserInfoReq): Promise<IFetchRes> => {
  const res = await fetch("/api/user/deleteUserInfo", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}

/**
 * 관리자 권한으로 댓글 삭제 API
 * @param {IDeleteCommentByAdminReq} params
 * @returns {Promise<IFetchRes>}
 */
export const deleteCommentByAdmin = async (params: IDeleteCommentByAdminReq): Promise<IFetchRes> => {
  const res = await fetch("/api/user/deleteCommentByAdmin", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}

/**
 * 댓글 삭제 API
 * @param {IDeleteCommentReq} params
 * @returns {Promise<IFetchRes>}
 */
export const deleteComment = async (params: IDeleteCommentReq): Promise<IFetchRes> => {
  const res = await fetch("/api/user/deleteComment", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}

/**
 * 댓글 생성 API
 * @param {IDeleteCommentReq} params
 * @returns {Promise<ICreateCommentRes>}
 */
export const createComment = async (params: ICreateCommentReq): Promise<ICreateCommentRes> => {
  const res = await fetch("/api/user/createComment", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}

/**
 * 댓글 수정 API
 * @param {IUpdateCommentReq} params
 * @returns {Promise<IUpdateCommentRes>}
 */
export const updateComment = async (params: IUpdateCommentReq): Promise<IUpdateCommentRes> => {
  const res = await fetch("/api/user/updateComment", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}

/**
 * 답글 생성 API
 * @param {ICreateReplyReq} params
 * @returns {Promise<ICreateReplyRes>}
 */
export const createReply = async (params: ICreateReplyReq): Promise<ICreateReplyRes> => {
  const res = await fetch("/api/user/createReply", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}

/**
 * 비밀번호 비교 API
 * @param {IComparePwReq} params
 * @returns {Promise<IComparePwRes>}
 */
export const comparePw = async (params: IComparePwReq): Promise<IComparePwRes> => {
  const res = await fetch("/api/user/comparePw", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}

/**
 * 비밀번호 변경 API
 * @param {IUpdatePwReq} params
 * @returns {Promise<IFetchRes>}
 */
export const updatePw = async (params: IUpdatePwReq): Promise<IFetchRes> => {
  const res = await fetch("/api/user/updatePw", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}

/**
 * 이메일 검증 API
 * @param {IValidateEmailReq} params
 * @returns {Promise<IFetchRes>}
 */
export const validateEmail = async (params: IValidateEmailReq): Promise<IFetchRes> => {
  const res = await fetch("/api/user/validateEmail", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}

/**
 * 사생활 보호 여부 업데이트 API
 * @param {IUpdateUserPrivacyReq} params
 * @returns {Promise<IFetchRes>}
 */
export const updateUserPrivacy = async (params: IUpdateUserPrivacyReq): Promise<IFetchRes> => {
  const res = await fetch("/api/user/updatePrivacy", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}

/**
 * 유저명 변경 API
 * @param {IUpdateUserNameReq} params
 * @returns {Promise<IFetchRes>}
 */
export const updateUserName = async (params: IUpdateUserNameReq): Promise<IFetchRes> => {
  const res = await fetch("/api/user/updateName", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}

/**
 * 프로필 이미지 삭제 API
 * @param {IDeleteUserProfileImgReq} params
 * @returns {Promise<IDeleteUserProfileImgRes>}
 */
export const deleteUserProfileImg = async (params: IDeleteUserProfileImgReq): Promise<IDeleteUserProfileImgRes> => {
  const res = await fetch("/api/user/deleteProfileImg", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}

/**
 * 프로필 이미지 업로드 API
 * @param {IUploadUserProfileImgUrlReq} params
 * @returns {Promise<IUploadUserProfileImgUrlRes>}
 */
export const uploadUserProfileImg = async (params: IUploadUserProfileImgUrlReq): Promise<IUploadUserProfileImgUrlRes> => {
  const res = await fetch("/api/user/uploadProfileImg", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}

/**
 * 프로필 이미지 변경 API
 * @param {IUpdateUserProfileImgReq} params
 * @returns {Promise<IUpdateUserProfileImgRes>}
 */
export const updateUserProfileImg = async (params: IUpdateUserProfileImgReq): Promise<IUpdateUserProfileImgRes> => {
  const res = await fetch("/api/user/updateProfileImg", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}

/**
 * 비밀번호 찾기 API
 * @param {IFindUserPwReq} params
 * @returns {Promise<IFetchRes>}
 */
export const findUserPw = async (params: IFindUserPwReq): Promise<IFetchRes> => {
  const res = await fetch("/api/user/findpw", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}

/**
 * 회원가입 API
 * @param {IRegisterUserReq} params
 * @returns {Promise<IRegisterUserRes>}
 */
export const registerUser = async (params: IRegisterUserReq): Promise<IRegisterUserRes> => {
  const res = await fetch("/api/user/register", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}

/**
 * 회원가입 검증 이메일 발송 API
 * @param {ISendRegisterVerifyEmailReq} params
 * @returns {Promise<ISendRegisterVerifyEmailRes>}
 */
export const sendRegisterVerifyEmail = async (params: ISendRegisterVerifyEmailReq): Promise<ISendRegisterVerifyEmailRes> => {
  const res = await fetch("/api/user/sendRegisterVerifyEmail", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}

/**
 * 회원가입 검증 이메일 발송 API
 * @param {IRegisterVerifyIdReq} params
 * @returns {Promise<IRegisterVerifyIdRes>}
 */
export const registerVerifyId = async (params: IRegisterVerifyIdReq): Promise<IRegisterVerifyIdRes> => {
  const res = await fetch("/api/user/registerVerifyId", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}