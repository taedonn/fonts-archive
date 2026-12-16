import { ReadonlyHeaders } from "next/dist/server/web/spec-extension/adapters/headers";
import React from "react";

/**
 * 클라이언트 사이드에서 기기 유형 조회
 * 'WINDOWS' | 'MAC' | 'IOS' | 'AOS'
 */
export const getDeviceTypeClient = (): TDeviceType => {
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
 */
export const getDeviceTypeServer = (headersList: ReadonlyHeaders): TDeviceType => {
  const ua = headersList.get('user-agent') || '';

  if (/Windows/i.test(ua)) return 'WINDOWS';
  if (/Macintosh|Mac OS X/i.test(ua)) return 'MAC';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'IOS';
  if (/Android/i.test(ua)) return 'AOS';
  return null;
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
