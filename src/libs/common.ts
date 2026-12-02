import { ReadonlyHeaders } from "next/dist/server/web/spec-extension/adapters/headers";
import React from "react";

/**
 * UTC에서 날짜만 반환
 * @param {string | Date} date
 * @returns {string}
 */
export const dateFormat = (date: string | Date): string => {

  if (!date) return "";

  const parsedDate = new Date(date);

  if (isNaN(parsedDate.getTime())) return "";

  const year = parsedDate.getUTCFullYear();
  const month = String(parsedDate.getUTCMonth() + 1).padStart(2, "0");
  const day = String(parsedDate.getUTCDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

/**
 * UTC에서 날짜와 시간 반환
 * @param {string} date
 * @returns {string | Date}
 */
export const timeFormat = (date: string | Date): string => {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (isNaN(parsedDate.getTime())) return "";

  const year = String(parsedDate.getUTCFullYear()).slice(2);
  const month = String(parsedDate.getUTCMonth() + 1).padStart(2, "0");
  const day = String(parsedDate.getUTCDate()).padStart(2, "0");

  const hours = String(parsedDate.getUTCHours()).padStart(2, "0");
  const minutes = String(parsedDate.getUTCMinutes()).padStart(2, "0");

  return `${year}.${month}.${day} ${hours}:${minutes}`;
}

/**
 * 문자열에서 숫자 추출
 * @param {string} string
 * @returns {number}
 */
export const getIntFromString = (string: string): number => {
  const regex = /[^0-9]/g;
  const result = string.replace(regex, "");
  return parseInt(result);
}

/**
 * 마우스 클릭 시 줌인/아웃 이벤트
 * @param {React.MouseEvent} e
 * @param {number} scale
 * @param {boolean} enabled
 * @returns {void}
 */
export const onMouseDown = (
  e: React.MouseEvent,
  scale: number,
  enabled: boolean
): void => {
  const target = e.currentTarget as HTMLElement;
  if (target && enabled) {
    target.style.transition = "0.2s";
    if (scale) target.style.transform = `scale(${scale})`;
  }
}

/**
 * 마우스 업 시 줌인 해제 이벤트
 * @param {React.MouseEvent} e
 * @returns {void}
 */
export const onMouseUp = (e: React.MouseEvent): void => {
  const target = e.currentTarget as HTMLElement;
  if (target) {
    target.style.transform = "scale(1)";
    target.style.transition = "0s";
  }
}

/**
 * 마우스 다운 시 줌인 해제 이벤트
 * @param {React.MouseEvent} e
 * @returns {void}
 */
export const onMouseOut = (e: React.MouseEvent): void => {
  const target = e.currentTarget as HTMLElement;
  if (target) {
    target.style.transform = "scale(1)";
    target.style.transition = "0s";
  }
}

/**
 * 마우스 클릭 시 스타일 변경 - 사이드 메뉴
 * @param {React.MouseEvent} e
 * @returns {void}
 */
export const onSideMenuMouseDown = (e: React.MouseEvent): void => {
  const target = e.currentTarget as HTMLElement;
  if (target) {
    target.classList.remove(
      "border-transparent",
      "lg:hover:bg-l-e",
      "lg:hover:dark:bg-d-4"
    );
    target.classList.add("border-h-1", "dark:border-f-8");
  }
}

/**
 * 마우스 클릭 해제 시 스타일 변경 - 사이드 메뉴
 * @param {React.MouseEvent} e
 * @returns {void}
 */
export const onSideMenuMouseUp = (e: React.MouseEvent): void => {
  const target = e.currentTarget as HTMLElement;
  if (target) {
    target.classList.remove("border-h-1", "dark:border-f-8");
    target.classList.add(
      "border-transparent",
      "lg:hover:bg-l-e",
      "lg:hover:dark:bg-d-4"
    );
  }
}

/**
 * 배열 숨김 처리
 * @param {string} name
 * @param {number} lettersToShow
 * @returns {string}
 */
export const hideUserName = (name: string, lettersToShow: number): string => {
  let arr = name.slice(lettersToShow, name.length);
  let newName = name.slice(0, lettersToShow);
  for (let i = 0; i < arr.length; i++) newName += "*";
  return newName;
}

/**
 * 시간 차이
 * @param {string} time
 * @returns {string}
 */
export const timeDiff = (time: string): string => {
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
 * 조회수 단위 변경 : 1000 => 1K
 * @param {number | null} n
 * @returns {string}
 */
export const changeNumberUnit = (n: number | null): string => {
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
 * 클라이언트 사이드에서 기기 유형 조회
 * 'WINDOWS' | 'MAC' | 'IOS' | 'AOS'
 * @returns {'WINDOWS' | 'MAC' | 'IOS' | 'AOS' | null}
 */
export const getDeviceTypeClient = (): 'WINDOWS' | 'MAC' | 'IOS' | 'AOS' | null => {
  if (typeof window !== 'undefined') {
    const ua = navigator.userAgent;

    if (/Macintosh|Mac OS X/.test(ua)) return 'MAC';
    if (/Windows/.test(ua)) return 'WINDOWS';
    if (/iPhone|iPad|iPod/.test(ua)) return 'IOS';
    if (/Android/.test(ua)) return 'AOS';
  }
  return null;
}

/**
 * 서버 사이드에서 기기 유형 조회
 * 'WINDOWS' | 'MAC' | 'IOS' | 'AOS'
 * @param {ReadonlyHeaders} headersList
 * @returns {'WINDOWS' | 'MAC' | 'IOS' | 'AOS' | null}
 */
export const getDeviceTypeServer = (headersList: ReadonlyHeaders): 'WINDOWS' | 'MAC' | 'IOS' | 'AOS' | null => {
  const ua = headersList.get('user-agent') || '';

  if (/Windows/i.test(ua)) return 'WINDOWS';
  if (/Macintosh|Mac OS X/i.test(ua)) return 'MAC';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'IOS';
  if (/Android/i.test(ua)) return 'AOS';
  return null;
}

/**
 * 객체를 쿼리스트링으로 변경
 * @param {{[key: string]: any}} params
 * @returns {string}
 */
export const objectToQueryString = (params: {[key: string]: any}): string => {
  return `?${new URLSearchParams(params).toString()}`;
}

/**
 * URI 변환 함수
 * @param {string} fontFamily
 * @returns {string}
 */
export const normalizeFontFamily = (fontFamily: string): string => {
  return decodeURIComponent(fontFamily).replaceAll("+", " ");
}
