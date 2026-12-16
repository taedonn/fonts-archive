// 페이징 별 최대 항목수
export const COUNT_LIMIT = 10;

/**
 * =====================================================================
 *  유효성 검증 패턴
 * =====================================================================
 */
export const EMAIL_PATTERN = /^[A-Za-z0-9_.-]+@[A-Za-z0-9-]+\.[A-Za-z0-9-]+$/;
// 비밀번호 패턴: 영문, 숫자, 특수문자 포함 8~20자
export const PW_PATTERN = /^(?=.*?[a-zA-Z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,20}$/;

/**
 * =====================================================================
 *  라벨링 옵션
 * =====================================================================
 */
// 폰트 형태 라벨링
export const FONT_TYPE_LABELS: Record<string, string> = {
  "Sans Serif": "고딕체",
  Serif: "명조체",
  "Hand Writing": "손글씨체",
  Display: "장식체",
};

// 문의 유형 라벨링
export const ISSUE_TYPE_LABELS: Record<string, string> = {
  font: "폰트",
  bug: "버그",
}

// 관리자 문의 유형 라벨링
export const ADMIN_ISSUE_TYPE_LABELS: Record<string, string> = {
  font: "폰트 관련 제보",
  bug: "버그 관련 제보",
}

// 공지 유형 라벨링
export const NOTICE_TYPE_LABELS: Record<string, string> = {
  service: "서비스",
  font: "폰트",
};

// OAuth 로그인 유형 라벨링
export const OAUTH_TYPE_LABELS: Record<string, string> = {
  google: "Google",
  kakao: "카카오",
  github: "GitHub",
  naver: "네이버",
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

// 댓글 목록 필터링 옵션
export const USER_COMMENT_FILTERS = [
  { value: "date", label: "최신순" },
  { value: "name", label: "이름순" },
];

// 공지 목록 필터링 옵션
export const NOTICE_TYPE_FILTERS = [
  { value: "all", label: "전체" },
  { value: "service", label: "서비스" },
  { value: "font", label: "폰트" },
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

// 관리자 댓글 목록 필터링 옵션
export const ADMIN_COMMENT_FILTERS = [
  { value: "date", label: "최신순" },
  { value: "name", label: "이름순" },
];

// 관리자 문의 목록 필터링 옵션
export const ADMIN_ISSUE_FILTERS = [
  { value: "all", label: "전체" },
  { value: "font", label: "폰트" },
  { value: "bug", label: "버그" },
  { value: "etc", label: "기타" },
];

// 관리자 공지 목록 필터링 옵션
export const ADMIN_NOTICE_FILTERS = [
  { value: "all", name: "전체" },
  { value: "font", name: "폰트" },
  { value: "service", name: "서비스" },
];

// 관리자 공지 추가 필터링 옵션
export const ADMIN_NOTICE_ADD_FILTERS = [
  { value: "service", name: "서비스" },
  { value: "font", name: "폰트" },
];

/**
 * =====================================================================
 *  구글 애드센스
 * =====================================================================
 */
// 폰트 목록
export const FONT_BOX_AD_PC = {
  style: "display: inline-block; width: 728px; height: 90px;",
  slot: "3707368535",
}
export const FONT_BOX_AD_MOBILE = {
  style: "display: inline-block; width: 300px; height: 100px;",
  slot: "1032069893",
}

// 폰트 상세 페이지
export const FONT_DETAIL_PAGE_AD_PC = {
  style: "width: 728px; height: 90px;",
  slot: "3707368535",
};
export const FONT_DETAIL_PAGE_AD_MOBILE = {
  style: "width: 300px; height: 100px;",
  slot: "1032069893",
};

// 문의사항 페이지
export const ISSUE_PAGE_AD_PC = {
  style: "width: 728px; height: 90px;",
  slot: "3707368535",
}
export const ISSUE_PAGE_AD_MOBILE = {
  style: "width: 300px; height: 100px;",
  slot: "1032069893",
}

// 공지사항 페이지
export const NOTICE_PAGE_AD_PC = {
  style: "width: 728px; height: 90px;",
  slot: "3707368535",
};
export const NOTICE_PAGE_AD_MOBILE = {
  style: "width: 300px; height: 100px;",
  slot: "1032069893",
};

// 회원가입 페이지
export const USER_REGISTER_PAGE_AD = {
  style: "width: 160px; height: 600px;",
  slot: "3299140583",
};

// 로그인 페이지
export const USER_LOGIN_PAGE_AD = {
  style: "width: 160px; height: 600px;",
  slot: "3299140583",
}

// 유저 정보 페이지
export const USER_INFO_PAGE_AD = {
  style: "width: 160px; height: 600px;",
  slot: "3299140583",
}

// 비밀번호 찾기 페이지
export const USER_FIND_PW_PAGE_AD = {
  style: "width: 160px; height: 600px;",
  slot: "3299140583",
}

// 댓글 목록 페이지
export const USER_COMMENTS_PAGE_AD_PC = {
  style: "width: 728px; height: 90px;",
  slot: "3707368535",
}
export const USER_COMMENTS_PAGE_AD_MOBILE = {
  style: "width: 300px; height: 100px;",
  slot: "1032069893",
}

// 서비스 이용약관 페이지
export const TERMS_PAGE_AD_PC = {
  style: "width: 728px; height: 90px;",
  slot: "3707368535",
}
export const TERMS_PAGE_AD_MOBILE = {
  style: "width: 300px; height: 100px;",
  slot: "1032069893",
}

// 개인정보 처리방침 페이지
export const PRIVACY_PAGE_AD_PC = {
  style: "width: 728px; height: 90px;",
  slot: "3707368535",
}
export const PRIVACY_PAGE_AD_MOBILE = {
  style: "width: 300px; height: 100px;",
  slot: "1032069893",
}