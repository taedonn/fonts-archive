"use client";

import React, { useEffect, useRef } from "react";

interface AdData {
  style: string;
  client: string;
  slot: string;
}

interface IProps {
  pc: AdData;
  mobile: AdData;
  marginTop?: number;
  marginBottom?: number;
  marginLeft?: number;
  marginRight?: number;
}

function AdSense(props: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const {
    pc,
    mobile,
    marginTop = 0,
    marginBottom = 0,
    marginLeft = 0,
    marginRight = 0,
  } = props;

  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  // 최초 1회만 광고를 불러오기 위한 변수
  const adRef = useRef<HTMLModElement>(null);

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  useEffect(() => {
    const width = window.innerWidth;
    const script = document.createElement("script");
    script.type = "text/javascript";
    script.appendChild(
      document.createTextNode(
        "(adsbygoogle = window.adsbygoogle || []).push({});",
      ),
    );

    if (width < 1024) {
      adRef.current!.setAttribute(
        "style",
        `margin-top: ${marginTop}rem; margin-bottom: ${marginBottom}rem; margin-left: ${marginLeft}; margin-right: ${marginRight}; ${mobile.style}`,
      );
      adRef.current!.setAttribute("data-ad-client", mobile.client);
      adRef.current!.setAttribute("data-ad-slot", mobile.slot);
    } else {
      adRef.current!.setAttribute(
        "style",
        `margin-top: ${marginTop}rem; margin-bottom: ${marginBottom}rem; margin-left: ${marginLeft}; margin-right: ${marginRight}; ${pc.style}`,
      );
      adRef.current!.setAttribute("data-ad-client", pc.client);
      adRef.current!.setAttribute("data-ad-slot", pc.slot);
    }
    adRef.current!.append(script);
  }, [
    pc.style,
    pc.client,
    pc.slot,
    mobile.style,
    mobile.client,
    mobile.slot,
    marginTop,
    marginBottom,
    marginLeft,
    marginRight,
  ]);

  return <ins ref={adRef} className="adsbygoogle"></ins>;
}

export default React.memo(AdSense);
