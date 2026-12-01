"use client";

import AdSense from "@/components/adSense";
import DummyText from "@/components/dummytext";
import { updateLikes } from "@/components/fn/fnApiUser";
import SkeletonBox from "@/components/skeletonbox";
import { onMouseDown, onMouseOut, onMouseUp } from "@/libs/common";
import { ISessionUser } from "@/types/commTypes";
import { useInfiniteQuery } from "@tanstack/react-query";
import { throttle } from "lodash";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";
import { useInView } from "react-intersection-observer";

interface IProps {
  expand: boolean;
  license: string;
  lang: string;
  type: string;
  sort: string;
  user: ISessionUser;
  filter: string;
  searchword: string;
  text: string;
}

interface LikedUser {
  font_id: number;
  user_auth: string;
  user_email: string;
  user_id: string;
}

export default function FontBox(props: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  // props
  const { expand, license, lang, type, sort, user, filter, searchword, text } =
    props;
  // 경로
  const pathname = usePathname();
  // react-intersection-observer 훅
  const { ref, inView } = useInView();
  // 폰트 로딩 콜백 - hook
  const FontFaceObserver = require("fontfaceobserver");

  /**
   * =====================================================================
   *  useMemo 선언부
   * =====================================================================
   */
  // 랜덤 넘버
  const randomNum = useMemo(() => {
    return Math.floor(Math.random() * 19);
  }, [pathname]);

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  // 알림 팝업 활성화 여부
  const [alertDisplay, setAlertDisplay] = useState<boolean>(false);
  // 좋아요 버튼 눌렀을 때 플로팅 영역 활성화 여부
  const [hoverDisplay, setHoverDisplay] = useState<boolean>(true);

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 스켈레톤 박스 반복문
   * @returns {React.JSX.Element[]}
   */
  const skeletonLoop = (): React.JSX.Element[] => {
    const limit = 20;
    const arr = [];
    for (let i = 0; i < limit; i++) arr.push(<SkeletonBox key={i} />);
    return arr;
  };

  /**
   * 로그인 중이 아닐 때 좋아요 클릭 방지 이벤트 핸들러
   * @param {React.MouseEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const handleLikeClick = (e: React.MouseEvent<HTMLInputElement>): void => {
    if (!user) {
      setAlertDisplay(true);
      e.preventDefault();
    }
  };

  /**
   * 좋아요 여부 변경 이벤트 핸들러
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {Promise<void>}
   */
  const handleLikeChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ): Promise<void> => {
    if (!user) return;

    setHoverDisplay(false);

    try {
      const params = {
        code: e.target.id,
        id: String(user.id),
        email: user.email,
        provider: user.provider,
      };

      let hoverEl = e.target.nextSibling?.nextSibling as HTMLDivElement;

      const res = await updateLikes(params);
      if (res.ok) {
        if (res.like) hoverEl.innerText = "좋아요 해제";
        else hoverEl.innerText = "좋아요";
      }
    } finally {
      setHoverDisplay(true);
    }
  };

  /**
   * 렌더링 시 좋아요 되어있는 폰트들은 체크된 상태로 변경
   * @param {number} fontId
   * @param {any} liked_user
   * @returns {boolean}
   */
  const handleDefaultLike = (fontId: number, liked_user: any): boolean => {
    if (!user) return false;
    else {
      const liked = liked_user.some(
        (obj: LikedUser) =>
          obj.user_id === String(user.id) && obj.font_id === fontId,
      );
      return liked ? true : false;
    }
  };

  /**
   * 알럿창 닫기
   * @returns {void}
   */
  const handleAlertClose = (): void => {
    setAlertDisplay(false);
  };

  /**
   * 스크롤 시 알럿창 닫기
   * @returns {void}
   */
  const handleScroll = (): void => {
    setAlertDisplay(false);
  };

  /**
   * =====================================================================
   *  useQuery 선언부
   * =====================================================================
   */
  const { isLoading, data, refetch, fetchNextPage, hasNextPage } =
    useInfiniteQuery({
      queryKey: ["fonts", { license, lang, type, sort, searchword, filter }],
      queryFn: async ({ pageParam }) => {
        await new Promise((res) => setTimeout(res, 100));
        const url = "/api/fontlist?";
        const options = {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        };
        const params = {
          user_id: user ? String(user.id) : "",
          id: pageParam,
          license: license,
          lang: lang,
          type: type,
          sort: sort,
          searchword: searchword,
          filter: filter,
        };
        const query = new URLSearchParams(params).toString();
        const res = await fetch(url + query, options);
        return res.json();
      },
      initialPageParam: "",
      getNextPageParam: (lastPage) => lastPage.nextId ?? undefined,
      refetchOnWindowFocus: false,
      staleTime: 60 * 1000,
    });

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  // react-intersection-observer 사용해 ref를 지정한 요소가 viewport에 있을 때 fetchNextPage 함수 실행
  useEffect(() => {
    if (inView && hasNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, fetchNextPage]);
  // 폰트 검색 필터링 값 변경 시 기존 데이터 지우고 useInfiniteQuery 재실행
  useEffect(() => {
    refetch();
  }, [license, lang, type, sort, searchword, filter, refetch]);
  // lodash/throttle을 이용해 스크롤 제어
  useEffect(() => {
    const throttledScroll = throttle(handleScroll, 500);
    window.addEventListener("scroll", throttledScroll);
    return () => {
      window.removeEventListener("scroll", throttledScroll);
    };
  }, []);
  // 폰트 로딩 콜백 - 투명도 변경
  useEffect(() => {
    if (data) {
      for (let i = 0; i < data.pages[data.pages.length - 1].fonts.length; i++) {
        let font = new FontFaceObserver(
          data.pages[data.pages.length - 1].fonts[i].font_family,
        );
        font.load(null, 5000).then(
          function () {
            // 폰트 로딩 시 텍스트 컬러 변경 (timeout 5초)
            let thisFont = document.getElementsByClassName(
              data.pages[data.pages.length - 1].fonts[i].code + "-text",
            );
            if (thisFont.length !== 0) {
              thisFont[0].classList.add("text-l-2", "dark:text-white");
              thisFont[0].classList.remove("text-l-b", "dark:text-d-6");
            }
          },
          function () {
            // 폰트 로딩 실패 시에도 텍스트 컬러 변경
            let thisFont = document.getElementsByClassName(
              data.pages[data.pages.length - 1].fonts[i].code + "-text",
            );
            if (thisFont.length !== 0) {
              thisFont[0].classList.add("text-l-2", "dark:text-white");
              thisFont[0].classList.remove("text-l-b", "dark:text-d-6");
            }
          },
        );
      }
    }
  }, [data, FontFaceObserver]);

  return (
    <>
      <div
        className={`${
          expand ? "w-full lg:w-[calc(100%-320px)]" : "w-full"
        } pt-12 px-4 lg:px-8 duration-200`}
      >
        <div className="w-full mt-8 mb-32 relative flex flex-col text-l-2 dark:text-white">
          {/* Google AdSense */}
          <div className="w-full flex">
            <AdSense
              pc={{
                style: "display: inline-block; width: 728px; height: 90px;",
                client: "ca-pub-7819549426971576",
                slot: "3707368535",
              }}
              mobile={{
                style: "display: inline-block; width: 300px; height: 100px;",
                client: "ca-pub-7819549426971576",
                slot: "1032069893",
              }}
              marginBottom={1}
            />
          </div>

          {/* 로그인 중이 아닐 때 좋아요 alert창 팝업 */}
          {alertDisplay && (
            <div className="fixed z-20 top-6 right-4 lg:right-8 w-max h-16 px-4 flex justify-between items-center rounded-lg text-sm bg-l-f dark:bg-d-3">
              <div className="flex items-center">
                <i className="text-lg text-h-1 dark:text-f-8 bi bi-stars"></i>
                <div className="ml-3">
                  좋아요 기능은 로그인 시 이용 가능합니다. <br />
                  <Link
                    href="/user/login"
                    className="text-h-1 dark:text-f-8 hover:underline"
                  >
                    로그인 하러 가기
                  </Link>
                </div>
              </div>
              <div
                onClick={handleAlertClose}
                onMouseDown={(e) => onMouseDown(e, 0.85, true)}
                onMouseUp={onMouseUp}
                onMouseOut={onMouseOut}
                className="flex justify-center items-center ml-3 cursor-pointer"
              >
                <i className="text-lg fa-solid fa-xmark"></i>
              </div>
            </div>
          )}

          {/* fetchNextPage */}
          <div className="w-full">
            {data &&
              data.pages.map((page) => {
                return (
                  <React.Fragment key={page.nextId ?? "lastPage"}>
                    {page.fonts.map(
                      (font: {
                        code: number;
                        name: string;
                        lang: string;
                        date: string;
                        source: string;
                        font_family: string;
                        font_type: string;
                        cdn_url: string;
                        liked_user: LikedUser;
                      }) => (
                        <div
                          aria-label="font-link"
                          key={font.code}
                          className="w-full group/wrap relative pt-6 lg:pt-8 pb-2 hover:rounded-lg border-t first:border-t-0 last:border-b border-l-b dark:border-d-6 hover:[&+div]:border-t-transparent hover:border-transparent hover:dark:border-transparent hover:bg-l-e hover:dark:bg-d-4 animate-fade-in-fontbox cursor-pointer"
                        >
                          <Link
                            href={`/post/${font.font_family.replaceAll(
                              " ",
                              "+",
                            )}`}
                            className="w-full h-full absolute z-10 left-0 top-0"
                          ></Link>
                          <link
                            href={font.cdn_url}
                            rel="stylesheet"
                            type="text/css"
                            itemProp="url"
                          ></link>
                          <div className="w-max pl-4 lg:pl-8 lg:relative flex tlg:flex-col lg:items-center">
                            <div className="text-lg lg:text-xl tlg:mb-2">
                              {font.name}
                            </div>
                            <div className="lg:ml-3">
                              by<span className="ml-2">{font.source}</span>
                            </div>
                            <div className="group absolute z-20 right-8 lg:-right-4 top-12 lg:top-1/2 translate-x-full -translate-y-1/2">
                              <input
                                onClick={handleLikeClick}
                                onChange={handleLikeChange}
                                type="checkbox"
                                id={font.code.toString()}
                                className="peer hidden"
                                defaultChecked={handleDefaultLike(
                                  font.code,
                                  font.liked_user,
                                )}
                              />
                              <label
                                htmlFor={font.code.toString()}
                                onMouseDown={(e) => onMouseDown(e, 0.8, true)}
                                onMouseUp={onMouseUp}
                                onMouseOut={onMouseOut}
                                className="block group cursor-pointer"
                              >
                                <i className="block group-peer-checked:hidden text-lg lg:text-xl bi bi-heart"></i>
                                <i className="hidden group-peer-checked:block text-lg lg:text-xl text-h-r bi bi-heart-fill"></i>
                              </label>
                              <div
                                className={`${
                                  hoverDisplay === true
                                    ? "group-hover:block"
                                    : "group-hover:hidden"
                                } w-max absolute z-10 left-1/2 top-8 px-3 py-1.5 text-[0.813rem] leading-none origin-top rounded hidden group-hover:animate-hover-delay bg-l-5 dark:bg-d-4 text-white dark:text-f-8 dark:drop-shadow-dark`}
                              >
                                {handleDefaultLike(
                                  font.code,
                                  font.liked_user,
                                ) === false
                                  ? "좋아요"
                                  : "좋아요 해제"}
                              </div>
                            </div>
                          </div>
                          <div className="w-full relative py-4 lg:py-6 overflow-hidden">
                            <div
                              style={{
                                fontFamily: "'" + font.font_family + "'",
                              }}
                              className="w-full pl-4 lg:pl-8 text-3xl lg:text-4xl text-normal"
                            >
                              <p
                                className={`${
                                  font.code + "-text"
                                } whitespace-nowrap text-l-b dark:text-d-6`}
                              >
                                <DummyText
                                  lang={font.lang}
                                  text={text}
                                  num={randomNum}
                                />
                              </p>
                            </div>
                            <div className="w-40 h-14 absolute right-0 top-1/2 -translate-y-1/2 bg-linear-to-l from-white dark:from-d-2 from-25% group-hover/wrap:from-l-e group-hover/wrap:dark:from-d-4"></div>
                          </div>
                        </div>
                      ),
                    )}
                  </React.Fragment>
                );
              })}
          </div>

          {/* 로딩 스켈레톤 */}
          {isLoading && <div className="w-full">{skeletonLoop()}</div>}

          {/* 폰트가 없을 때 */}
          {data && data.pages[0].fonts.length === 0 && (
            <div className="w-full py-14 flex flex-col justify-center items-center rounded-lg text-h-1 dark:text-white bg-h-e dark:bg-d-3">
              <i className="text-[100px] leading-none bi bi-emoji-tear"></i>
              <div className="text-xl mt-6 text-center font-bold">
                찾으시는 폰트가 없습니다.
              </div>
            </div>
          )}

          {/* 뷰포트 만날 시 다음 데이터 로딩 */}
          <span className="w-full" ref={ref}></span>

          {/* 로딩 바 */}
          {hasNextPage && (
            <div className="w-full h-20 absolute left-0 bottom-0 translate-y-full flex justify-center items-center">
              <span className="loader w-9 h-9 border-2 border-h-e dark:border-d-6 border-b-h-1 dark:border-b-f-8"></span>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
