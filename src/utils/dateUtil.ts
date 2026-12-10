import dayjs from 'dayjs';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';

dayjs.extend(isSameOrBefore);
dayjs.extend(isSameOrAfter);

export default class dateUtil {
  /**
   * 날짜 설정
   * @param {string | Date} date 날짜 값
   * @param {string} format 날짜 형식 (YYYY-MM-DD HH:mm:ss)
   * @returns {string} date를 format 형식으로 변환하여 반환
   */
  static setDate(date: string | Date, format: string): string {
    const thisDate = date.toString();
    return dayjs(thisDate).format(format);
  }

  /**
   * 동일 일자 여부
   * @param {string | Date} from 시작 날짜
   * @param {string | Date} to 종료 날짜
   * @returns {boolean} true (동일 날짜), false (다른 날짜)
   */
  static isSame(from: string | Date, to: string | Date): boolean {
    const thisFrom = from.toString();
    const thisTo = to.toString();
    return dayjs(thisFrom).isSame(dayjs(thisTo));
  }

  /**
   * 이전 일자 여부
   * @param {string | Date} from 시작 날짜
   * @param {string | Date} to 종료 날짜
   * @returns {boolean} true (시작 < 종료), false (시작 >= 종료)
   */
  static isBefore(from: string | Date, to: string | Date): boolean {
    const thisFrom = from.toString();
    const thisTo = to.toString();
    return dayjs(thisFrom).isBefore(dayjs(thisTo));
  }

  /**
   * 이후 일자 여부
   * @param {string | Date} from 시작 날짜
   * @param {string | Date} to 종료 날짜
   * @returns {boolean} true (시작 > 종료), false (시작 <= 종료)
   */
  static isAfter(from: string | Date, to: string | Date): boolean {
    const thisFrom = from.toString();
    const thisTo = to.toString();
    return dayjs(thisFrom).isAfter(dayjs(thisTo));
  }

  /**
   * 이전 일자 여부 (동일 포함)
   * @param {string | Date} from 시작 날짜
   * @param {string | Date} to 종료 날짜
   * @returns {boolean} true (시작 <= 종료), false (시작 > 종료)
   */
  static isSameOrBefore(from: string | Date, to: string | Date): boolean {
    const thisFrom = from.toString();
    const thisTo = to.toString();
    return dayjs(thisFrom).isSameOrBefore(dayjs(thisTo));
  }

  /**
   * 이후 일자 여부 (동일 포함)
   * @param {string | Date} from 시작 날짜
   * @param {string | Date} to 종료 날짜
   * @returns {boolean} true (시작 >= 종료), false (시작 < 종료)
   */
  static isSameOrAfter(from: string | Date, to: string | Date): boolean {
    const thisFrom = from.toString();
    const thisTo = to.toString();
    return dayjs(thisFrom).isSameOrAfter(dayjs(thisTo));
  }
}