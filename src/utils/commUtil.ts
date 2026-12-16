
export default class commUtil {
  /**
   * 문자열에서 숫자 추출
   */
  static getIntFromStr(str: string): number {
    const regex = /[^0-9]/g;
    const result = str.replace(regex, "");
    return parseInt(result);
  }

  /**
   * 유저명 마스킹 처리 (ex.홍**)
   */
  static maskUserName = (name: string, lettersToShow: number): string => {
    let arr = name.slice(lettersToShow, name.length);
    let newName = name.slice(0, lettersToShow);
    for (let i = 0; i < arr.length; i++) newName += "*";
    return newName;
  }

  /**
   * 조회수 단위 변경 : 1000 => 1K
   */
  static changeNumberUnit = (n: number | null): string => {
    const ranges = [
      { divider: 1e6, suffix: "M" },
      { divider: 1e3, suffix: "k" },
    ];

    if (n === null) {
      return "";
    } else {
      for (let i = 0; i < ranges.length; i++) {
        if (n >= ranges[i].divider) {
          return (n / ranges[i].divider).toFixed(1).toString() + ranges[i].suffix;
        }
      }
    }
    return n.toString();
  }

  /**
   * 시간 차이 계산
   */
  static getTimeDiff = (time: string | Date): string => {
    const currentTime = new Date();
    const createdTime = new Date(time);

    const diffTime = currentTime.getTime() - createdTime.getTime();
    const diffDay = diffTime / (24 * 60 * 60 * 1000);
    const diffHour = diffTime / (60 * 60 * 1000);

    return diffDay < 1
      ? Math.floor(diffHour) + "시간 전"
      : Math.floor(diffDay) + "일 전";
  }

  /**
   * 쿠키 유효기간 (호출 시점 기준 1달 후)
   * - 모듈 로드 시점에 한 번만 계산하면 오래 켜둔 탭에서 값이 어긋나므로 호출 시 계산
   */
  static getCookieExpires = (): Date => {
    const expires = new Date();
    expires.setMonth(expires.getMonth() + 1);
    return expires;
  };

  /**
   * 객체를 쿼리스트링으로 변경
   */
  static objectToQueryString = (params: {[key: string]: any}): string => {
    return `?${new URLSearchParams(params).toString()}`;
  }

  /**
   * URI 변환 함수
   */
  static normalizeFontFamily = (fontFamily: string): string => {
    return decodeURIComponent(fontFamily).replaceAll("+", " ");
  }

  /**
   * 1 이상 max 이하의 랜덤 정수
   */
  static getRandomInt = (max: number): number => {
    return Math.floor(Math.random() * max) + 1;
  }

  /**
   * 유저 프로필 이미지 (공개 프로필 설정 반영)
   */
  static getProfileImage = (user: ISessionUser): string => {
    return user.protected && user.provider !== "credentials"
      ? user.public_img
      : user.image;
  };

  /**
   * 댓글/답글 생성 시 공통으로 전달하는 작성자 정보
   */
  static getAuthorPayload = (font: IFont, user: ISessionUser) => ({
    font_id: font.code,
    font_name: font.name,
    font_family: font.font_family,
    user_id: user.id,
    user_name: user.name,
    user_email: user.email,
    user_auth: user.provider,
    user_image: this.getProfileImage(user),
    user_privacy: user.protected,
  });

  /**
   * URL 생성 (기본값인 항목은 undefined로 전달)
   */
  static buildUrl = ({
    url,
    page,
    defaultPage = 1,
    filter,
    defaultFilter = "all",
    search,
    defaultSearch = ""
  }: {
    url: string,
    page?: number,
    defaultPage?: number;
    filter?: string,
    defaultFilter?: string,
    search?: string,
    defaultSearch?: string,
  }) => {
    const params = new URLSearchParams();

    if (page) {
      if (!defaultPage || defaultPage !== page) params.set("page", String(page));
    }
    if (filter) {
      if (!defaultFilter || defaultFilter !== filter) params.set("filter", filter);
    }
    if (search) {
      if (!defaultSearch || defaultSearch !== search) params.set("search", search);
    }

    const queryString = params.toString();

    return `${url}${queryString === "" ? "" : `?${queryString}`}`;
  }
}