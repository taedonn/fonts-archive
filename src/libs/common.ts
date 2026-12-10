import { ReadonlyHeaders } from "next/dist/server/web/spec-extension/adapters/headers";
import React from "react";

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
      "lg:hover:bg-theme-e",
      "lg:hover:dark:bg-theme-d-4"
    );
    target.classList.add("border-theme-h-1", "dark:border-theme-f-8");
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
    target.classList.remove("border-theme-h-1", "dark:border-theme-f-8");
    target.classList.add(
      "border-transparent",
      "lg:hover:bg-theme-e",
      "lg:hover:dark:bg-theme-d-4"
    );
  }
}
