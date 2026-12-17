import { ReadonlyHeaders } from "next/dist/server/web/spec-extension/adapters/headers";
import React from "react";

/**
 * User-Agent 문자열로 기기 유형 판별
 * iPhone/iPad UA에는 "like Mac OS X"가 포함되므로 반드시 모바일을 먼저 검사
 */
const parseDeviceType = (ua: string): TDeviceType => {
  if (/iPhone|iPad|iPod/i.test(ua)) return 'IOS';
  if (/Android/i.test(ua)) return 'AOS';
  if (/Windows/i.test(ua)) return 'WINDOWS';
  if (/Macintosh|Mac OS X/i.test(ua)) return 'MAC';
  return null;
}

/**
 * 클라이언트 사이드에서 기기 유형 조회
 * 'WINDOWS' | 'MAC' | 'IOS' | 'AOS'
 */
export const getDeviceTypeClient = (): TDeviceType => {
  if (typeof window === 'undefined') return null;

  const deviceType = parseDeviceType(navigator.userAgent);

  // iPadOS 13+ Safari는 데스크톱 UA(Macintosh)를 보내므로 터치 지원 여부로 보정
  if (deviceType === 'MAC' && navigator.maxTouchPoints > 1) return 'IOS';

  return deviceType;
}

/**
 * 서버 사이드에서 기기 유형 조회
 * 'WINDOWS' | 'MAC' | 'IOS' | 'AOS'
 */
export const getDeviceTypeServer = (headersList: ReadonlyHeaders): TDeviceType => {
  return parseDeviceType(headersList.get('user-agent') || '');
}

/**
 * 마우스 이벤트 묶음
 */
export const pressEvents = (scale?: number, enabled?: boolean) => ({
  onMouseDown: (e: React.MouseEvent<HTMLElement>) => {
    const target = e.currentTarget as HTMLElement;
    if (target && enabled !== false) {
      target.style.transition = "0.2s";
      if (scale) target.style.transform = `scale(${scale || 0.95})`;
    }
  },
  onMouseUp: (e: React.MouseEvent<HTMLElement>) => {
    const target = e.currentTarget as HTMLElement;
    if (target && enabled !== false) {
      target.style.transform = "scale(1)";
      target.style.transition = "0s";
    }
  },
  onMouseOut: (e: React.MouseEvent<HTMLElement>) => {
    const target = e.currentTarget as HTMLElement;
    if (target && enabled !== false) {
      target.style.transform = "scale(1)";
      target.style.transition = "0s";
    }
  },
});

/**
 * 사이드메뉴 마우스 이벤트 묶음
 */
export const sideMenuPressEvents = () => ({
  onMouseDown: (e: React.MouseEvent<HTMLElement>) => {
    const target = e.currentTarget as HTMLElement;
    if (target) {
      target.classList.remove(
        "border-transparent",
        "lg:hover:bg-theme-e",
        "lg:hover:dark:bg-theme-d-4"
      );
      target.classList.add("border-theme-h-1", "dark:border-theme-f-8");
    }
  },
  onMouseUp: (e: React.MouseEvent<HTMLElement>) => {
    const target = e.currentTarget as HTMLElement;
    if (target) {
      target.classList.remove("border-theme-h-1", "dark:border-theme-f-8");
      target.classList.add(
        "border-transparent",
        "lg:hover:bg-theme-e",
        "lg:hover:dark:bg-theme-d-4"
      );
    }
  },
  onMouseOut: (e: React.MouseEvent<HTMLElement>) => {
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
});

/**
 * TextArea 높이 자동 조절
 */
export const resizeTextarea = (textarea: HTMLTextAreaElement): void => {
  textarea.style.height = "0px";
  textarea.style.height = `${textarea.scrollHeight + 4}px`;
};

/**
 * 요소 위치로 스크롤
 */
export const scrollToElement = (el: HTMLElement): void => {
  window.scrollTo({ top: el.offsetTop, behavior: "smooth" });
};

/**
 * 해당 ID의 입력 영역으로 스크롤
 */
export const scrollToElementById = (id: string): void => {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "center" });
};
