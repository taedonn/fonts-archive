// 페이징 별 최대 항목수
export const COUNT_LIMIT = 10;

/**
 * =====================================================================
 *  유효성 검증 패턴
 * =====================================================================
 */
export const EMAIL_PATTERN = /^[A-Za-z0-9_.-]+@[A-Za-z0-9-]+\.[A-Za-z0-9-]+/;

/**
 * =====================================================================
 *  폰트 유형 정의
 * =====================================================================
 */
// 폰트 형태
export const FONT_TYPE_LABELS: Record<string, string> = {
  "Sans Serif": "고딕체",
  Serif: "명조체",
  "Hand Writing": "손글씨체",
  Display: "장식체",
};

/**
 * =====================================================================
 *  필터링 옵션
 * =====================================================================
 */
// 문의 목록 필터링 옵션
export const ISSUE_TYPE_FILTERS = [
  { value: "font", name: "폰트 관련 제보" },
  { value: "bug", name: "버그 관련 제보" },
  { value: "etc", name: "기타 문의 사항" },
];

// 관리자 폰트 목록 필터링 옵션
export const ADMIN_FONT_FILTERS = [
  { value: "date", label: "최신순" },
  { value: "name", label: "이름순" },
  { value: "view", label: "조회순" },
  { value: "like", label: "좋아요순" },
];

// 관리자 유저 목록 필터링 옵션
export const ADMIN_USER_FILTERS = [
  { value: "date", name: "최신순" },
  { value: "name", name: "이름순" },
  { value: "report", name: "신고순" },
];

// 관리자 공지 목록 필터링 옵션
export const ADMIN_NOTICE_FILTERS = [
  { value: "all", name: "전체" },
  { value: "font", name: "폰트" },
  { value: "service", name: "서비스" },
];

// 관리자 댓글 목록 필터링 옵션
export const ADMIN_COMMENT_FILTERS = [
  { value: "date", label: "최신순" },
  { value: "name", label: "이름순" },
];

/**
 * =====================================================================
 *  구글 애드센스
 * =====================================================================
 */
// 폰트 상세 페이지
export const FONT_DETAIL_PAGE_AD_PC = {
  style: "display: inline-block; width: 728px; height: 90px;",
  client: "ca-pub-7819549426971576",
  slot: "3707368535",
};
export const FONT_DETAIL_PAGE_AD_MOBILE = {
  style: "display: inline-block; width: 300px; height: 100px;",
  client: "ca-pub-7819549426971576",
  slot: "1032069893",
};

// 문의사항 페이지
export const ISSUE_PAGE_AD_PC = {
  style: "display: inline-block; width: 728px; height: 90px;",
  client: "ca-pub-7819549426971576",
  slot: "3707368535",
}
export const ISSUE_PAGE_AD_MOBILE = {
  style: "display: inline-block; width: 300px; height: 100px;",
  client: "ca-pub-7819549426971576",
  slot: "1032069893",
}
