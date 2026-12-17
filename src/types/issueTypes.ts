/**
 * =====================================================================
 *  문의사항 이미지 업로드 API 인터페이스
 * =====================================================================
 */
export interface IIssueUploadImgReq {
  img_type: string;
  file_type: string;
}
export interface IIssueUploadImgRes extends IFetchRes {
  url: string;
  img_url: string;
}

/**
 * =====================================================================
 *  문의사항 생성 API 인터페이스
 * =====================================================================
 */
export interface IIssueCreateIssueReq {
  title: string;
  email: string;
  content: string;
  type: string;
  img_length: number;
  img_1: string;
  img_2: string;
  img_3: string;
  img_4: string;
  img_5: string;
  issue_closed_type: string;
}