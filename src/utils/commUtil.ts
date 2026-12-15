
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
   * 해당 id 의 입력 영역으로 스크롤
   */
  static scrollToField = (id: string): void => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "center" });
  };
}