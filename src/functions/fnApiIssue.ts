import { IIssueCreateIssueReq, IIssueUploadImgReq, IIssueUploadImgRes } from "@/types/issueTypes";

/**
 * 문의사항 이미지 업로드 API
 * @param {IIssueUploadImgReq} params
 * @returns {Promise<IIssueUploadImgRes>}
 */
export const issueUploadImg = async (params: IIssueUploadImgReq): Promise<IIssueUploadImgRes> => {
  const res = await fetch("/api/issue/uploadImg", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}

/**
 * 문의사항 이미지 업로드 API
 * @param {IIssueCreateIssueReq} params
 * @returns {Promise<IFetchRes>}
 */
export const issueCreateIssue = async (params: IIssueCreateIssueReq): Promise<IFetchRes> => {
  const res = await fetch("/api/issue/createIssue", {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await res.json();
}