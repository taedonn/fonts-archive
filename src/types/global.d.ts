declare module '*.css';

declare global {
  /**
   * =====================================================================
   *  공통 선언부
   * =====================================================================
   */
  type TDeviceType = "WINDOWS" | "MAC" | "IOS" | "AOS" | null;

  type TFontFieldKey =
    | "name"
    | "lang"
    | "date"
    | "font_family"
    | "font_type"
    | "font_weight"
    | "source"
    | "source_link"
    | "download_link"
    | "cdn_css"
    | "cdn_link"
    | "cdn_import"
    | "cdn_font_face"
    | "cdn_url"
    | "license"
    | "license_text";

  type TLicenseFieldKey =
    | "license_print"
    | "license_web"
    | "license_video"
    | "license_package"
    | "license_embed"
    | "license_bici"
    | "license_ofl"
    | "license_purpose";

  interface IWindow {
    Kakao: any;
  }
  
  interface IFetchRes {
    ok: boolean;
    msg: string;
  }

  interface IStateMsg {
    state: string;
    msg: string;
  }

  interface IOption {
    value: string;
    name: string;
  }

  /**
   * =====================================================================
   *  테이블 구조 선언부
   * =====================================================================
   */
  interface IFont {
    code: number;
    name: string;
    lang: string;
    date: string;
    view: number;
    like: number;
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
    updated_at: Date;
    show_type: boolean;
  }

  interface IUser {
    user_no: number;
    user_name: string;
    user_id: string;
    user_pw: string;
    auth: string;
    user_email_token: string;
    user_email_confirm: boolean;
    profile_img: string;
    public_img: string;
    protected: boolean;
    nickname_reported: number;
    created_at: Date;
    updated_at: Date;
  }

  interface ILikedUser {
    user_email?: string;
    user_auth?: string;
    user_id: number;
    font_id: number;
  }

  interface ILike {
    font_id: number;
    user_id: number;
    user_email?: string;
    user_auth?: string;
  }

  interface IComment {
    font_id: number;
    font_name: string;
    font_family: string;
    user_id: number;
    user_name: string;
    user_email?: string;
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

  interface IReport {
    report_id: number;
    report_font_code: number;
    report_user_id: number;
    reported_user_id: number;
    comment_id: number;
    report_nickname: boolean;
    report_politics: boolean;
    report_swearing: boolean;
    report_etc: boolean;
    report_text: string;
    created_at: Date;
    updated_at: Date;
  }

  interface IIssue {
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

  interface INotice {
    notice_id: number;
    notice_type: string;
    notice_title: string;
    notice_content: string;
    notice_show_type: boolean;
    notice_created_at: Date;
    notice_updated_at: Date;
  }

  interface IAlert {
    alert_id: number;
    alert_type: string;
    alert_read: boolean;
    alert_page: string;
    alert_link: string;
    sender_name: string;
    sender_img: string;
    sender_content: string;
    recipent_email: string;
    recipent_auth: string;
    created_at: Date;
    comment_id: number;
    user_no: number;
  }

  /**
   * =====================================================================
   *  Next-Auth 선언부
   * =====================================================================
   */
  interface IOAuthUser {
    user_no: number;
    user_name: string;
    user_id: string;
    auth: string;
    protected: boolean;
    public_img: string;
  }

  interface ISessionUser {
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
   *  알럿 선언부
   * =====================================================================
   */
  interface ILoginAlertOptions {
    isActive: boolean;
    onClose: () => void;
  }

  type TAlertStatus = "success" | "fail";

  interface IFloatingAlert {
    id: number;
    status: TAlertStatus;
    message: import("react").ReactNode;
  }

  interface IFloatingAlertOptions {
    alert: IFloatingAlert | null;
    onClose: () => void;
  }
}

export { };

