"use client";

import React, { useEffect, useEffectEvent, useRef } from "react";

interface IAdData {
  style: string;
  slot: string;
}

interface IProps {
  pc: IAdData;
  mobile: IAdData;
  marginTop?: number;
  marginBottom?: number;
  marginLeft?: number;
  marginRight?: number;
}

type AdWindow = Window & { adsbygoogle?: unknown[] };

// 모바일/PC 분기 기준 (px)
const MOBILE_BREAKPOINT = 1024;

function AdSense({
  pc,
  mobile,
  marginTop = 0,
  marginBottom = 0,
  marginLeft = 0,
  marginRight = 0,
}: IProps) {
  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  const adRef = useRef<HTMLModElement>(null);
  // 같은 <ins> 에 광고를 두 번 요청하면 AdSense 에러가 발생하므로 1회만 요청
  const isLoaded = useRef(false);

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 화면 너비에 맞는 광고 설정을 적용하고 광고를 요청
   * (props 변경으로 effect 가 재실행되지 않도록 useEffectEvent 사용)
   */
  const loadAd = useEffectEvent((): void => {
    const ad = adRef.current;

    if (!ad || isLoaded.current) return;

    const data = window.innerWidth < MOBILE_BREAKPOINT ? mobile : pc;

    ad.style.cssText = `display: inline-block; margin-top: ${marginTop}rem; margin-bottom: ${marginBottom}rem; margin-left: ${marginLeft}rem; margin-right: ${marginRight}rem; ${data.style}`;
    ad.setAttribute("data-ad-client", "ca-pub-7819549426971576");
    ad.setAttribute("data-ad-slot", data.slot);

    try {
      const w = window as AdWindow;
      (w.adsbygoogle = w.adsbygoogle || []).push({});
      isLoaded.current = true;
    } catch {}
  });

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  useEffect(() => {
    loadAd();
  }, []);

  return <ins ref={adRef} className="adsbygoogle"></ins>;
}

export default React.memo(AdSense);
