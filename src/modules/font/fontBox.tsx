"use client";

import { updateLikes } from "@/functions/fnApiUser";
import { useAlert } from "@/layout/provider/alertProvider";
import { onMouseDown, onMouseOut, onMouseUp } from "@/libs/common";
import AdSense from "@/modules/adSense";
import DummyText from "@/modules/font/dummyText";
import { ISearchFontsData, ISearchFontsRes } from "@/types/fontTypes";
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import FontFaceObserver from "fontfaceobserver";
import { throttle } from "lodash";
import { AnimatePresence } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useId, useMemo, useState } from "react";
import { useInView } from "react-intersection-observer";
import { searchFonts } from "../../functions/fnApiFont";
import Motion from "../motion";
import SkeletonBox from "./skeletonBox";

// 조회 실패 시 반환할 빈 페이지
const EMPTY_PAGE: ISearchFontsRes = {
  ok: false,
  msg: "",
  fonts: [],
  nextId: null,
  sort: null,
};

interface IFontItemProps {
  font: ISearchFontsData;
  text: string;
  randomNum: number;
  isLiked: boolean;
  isLikePending: boolean;
  onLikeClick: (e: React.MouseEvent<HTMLInputElement>) => void;
  onLikeChange: (fontCode: number) => void;
}

/**
 * 폰트 목록의 항목 컴포넌트
 * - 웹폰트 로딩 여부를 항목 자체 state로 관리 (해당 항목만 리렌더링)
 */
function FontItem(props: IFontItemProps) {
  const {
    font,
    text,
    randomNum,
    isLiked,
    isLikePending,
    onLikeClick,
    onLikeChange,
  } = props;
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const likeId = useId();

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  // 웹폰트 로딩 여부 (로딩 완료 또는 실패/타임아웃 시 true)
  const [isFontLoaded, setIsFontLoaded] = useState<boolean>(false);

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  useEffect(() => {
    let isCancelled = false;
    const markLoaded = (): void => {
      if (!isCancelled) setIsFontLoaded(true);
    };

    // 5초 타임아웃, 로딩에 실패해도 텍스트 컬러 변경
    new FontFaceObserver(font.font_family)
      .load(null, 5000)
      .then(markLoaded, markLoaded);

    return () => {
      isCancelled = true;
    };
  }, [font.font_family]);

  return (
    <Motion className="w-full group/wrap relative pt-6 lg:pt-8 pb-2 hover:rounded-lg border-t first:border-t-0 last:border-b border-theme-b dark:border-theme-d-6 hover:[&+div]:border-t-transparent hover:border-transparent hover:dark:border-transparent hover:bg-theme-e hover:dark:bg-theme-d-4 cursor-pointer">
      <Link
        href={`/post/${font.font_family.replaceAll(" ", "+")}`}
        aria-label={font.name}
        className="w-full h-full absolute z-2 left-0 top-0"
      />
      <link
        href={font.cdn_url}
        rel="stylesheet"
        type="text/css"
        itemProp="url"
      />
      <div className="w-max pl-4 lg:pl-8 lg:relative flex tlg:flex-col lg:items-center">
        <div className="text-lg lg:text-xl tlg:mb-2">{font.name}</div>
        <div className="lg:ml-3">
          by<span className="ml-2">{font.source}</span>
        </div>
        <div className="group absolute z-3 right-8 lg:-right-4 top-12 lg:top-1/2 translate-x-full -translate-y-1/2">
          <input
            onClick={onLikeClick}
            onChange={() => onLikeChange(font.code)}
            type="checkbox"
            id={likeId}
            className="peer hidden"
            disabled={isLikePending}
            defaultChecked={isLiked}
          />
          <label
            htmlFor={likeId}
            onMouseDown={(e) => onMouseDown(e, 0.8, true)}
            onMouseUp={onMouseUp}
            onMouseOut={onMouseOut}
            className="block group cursor-pointer"
          >
            <i className="block group-peer-checked:hidden text-lg lg:text-xl bi bi-heart" />
            <i className="hidden group-peer-checked:block text-lg lg:text-xl text-theme-h-r bi bi-heart-fill" />
          </label>
          <div
            className={`${
              isLikePending ? "group-hover:hidden" : "group-hover:block"
            } w-max absolute z-10 left-1/2 top-8 px-3 py-1.5 text-[0.813rem] leading-none origin-top rounded hidden group-hover:animate-hover-delay bg-theme-5 dark:bg-theme-d-4 text-theme-w dark:text-theme-f-8 dark:drop-shadow-dark`}
          >
            <span className="hidden group-has-checked:inline">좋아요 해제</span>
            <span className="inline group-has-checked:hidden">좋아요</span>
          </div>
        </div>
      </div>
      <div className="w-full relative py-4 lg:py-6 overflow-hidden">
        <div
          style={{ fontFamily: "'" + font.font_family + "'" }}
          className="w-full pl-4 lg:pl-8 text-3xl lg:text-4xl text-normal"
        >
          <p
            className={`${
              isFontLoaded
                ? "text-theme-2 dark:text-theme-w"
                : "text-theme-b dark:text-theme-d-6"
            } whitespace-nowrap`}
          >
            <DummyText lang={font.lang} text={text} num={randomNum} />
          </p>
        </div>
        <div className="w-40 h-14 absolute right-0 top-1/2 -translate-y-1/2 bg-linear-to-l from-theme-w dark:from-theme-d-2 from-25% group-hover/wrap:from-theme-e group-hover/wrap:dark:from-theme-d-4"></div>
      </div>
    </Motion>
  );
}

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

/**
 * 폰트 목록 컴포넌트
 */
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
  const { ref, inView, entry } = useInView();
  // 알럿 커스텀 훅
  const { showLoginAlert, hideLoginAlert } = useAlert();
  // 쿼리 클라이언트
  const queryClient = useQueryClient();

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
   *  useQuery / useMutation 선언부
   * =====================================================================
   */
  const { isLoading, data, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: [
        "searchFonts",
        pathname,
        user?.id,
        license,
        lang,
        type,
        sort,
        searchword,
        filter,
      ],
      queryFn: async ({ pageParam }): Promise<ISearchFontsRes> => {
        try {
          const res = await searchFonts({
            user_id: user ? String(user.id) : "",
            id: String(pageParam),
            license: license,
            lang: lang,
            type: type,
            sort: sort,
            searchword: searchword,
            filter: filter,
          });

          if (res.ok && res.fonts) return res;
        } catch {}

        return EMPTY_PAGE;
      },
      initialPageParam: "",
      getNextPageParam: (lastPage) =>
        lastPage.nextId ? String(lastPage.nextId) : undefined,
      refetchOnWindowFocus: false,
    });

  // 좋아요 변경 (진행 중에는 모든 좋아요 버튼 비활성화)
  const { mutate: toggleLike, isPending: isLikePending } = useMutation({
    mutationFn: (fontCode: number) =>
      updateLikes({
        code: String(fontCode),
        id: String(user.id),
        email: user.email,
        provider: user.provider,
      }),
    onSuccess: async (res) => {
      if (res.ok) {
        await queryClient.invalidateQueries({
          queryKey: ["searchFonts"],
          type: "all",
        });
      }
    },
  });

  // 불러온 모든 페이지의 폰트
  const fonts: ISearchFontsData[] =
    data?.pages.flatMap((page) => page.fonts ?? []) ?? [];

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 로그인 중이 아닐 때 좋아요 클릭 방지 이벤트 핸들러
   * @param {React.MouseEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const handleLikeClick = (e: React.MouseEvent<HTMLInputElement>): void => {
    if (!user) {
      showLoginAlert();
      e.preventDefault();
    }
  };

  /**
   * 좋아요 여부 변경 이벤트 핸들러
   * @param {number} fontCode
   * @returns {void}
   */
  const handleLikeChange = (fontCode: number): void => {
    if (!user) return;
    toggleLike(fontCode);
  };

  /**
   * 현재 유저가 해당 폰트를 좋아요 했는지 여부
   * @param {ISearchFontsData} font
   * @returns {boolean}
   */
  const isLikedByUser = (font: ISearchFontsData): boolean => {
    return (
      !!user &&
      font.liked_user.some(
        (obj) => obj.user_id === user.id && obj.font_id === font.code,
      )
    );
  };

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  // 스크롤 시 알럿창 닫기 (lodash/throttle로 500ms에 한 번만 실행)
  useEffect(() => {
    const throttledHide = throttle(() => hideLoginAlert(), 500);
    window.addEventListener("scroll", throttledHide, { passive: true });
    return () => {
      window.removeEventListener("scroll", throttledHide);
      throttledHide.cancel();
    };
  }, [hideLoginAlert]);

  // 감시 요소가 viewport에 보이면 다음 페이지 로딩
  useEffect(() => {
    if (!inView || !hasNextPage || isFetchingNextPage) return;

    const target = entry?.target;
    if (target && target.getBoundingClientRect().top > window.innerHeight)
      return;

    fetchNextPage();
  }, [inView, entry, hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <div
      className={`${
        expand ? "w-full lg:w-[calc(100%-320px)]" : "w-full"
      } pt-12 px-4 lg:px-8 duration-200`}
    >
      <div className="w-full mt-8 mb-32 relative flex flex-col text-theme-2 dark:text-theme-w">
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

        {/* 폰트 목록 */}
        <div className="w-full">
          <AnimatePresence>
            {fonts.map((font) => (
              <FontItem
                key={font.code}
                font={font}
                text={text}
                randomNum={randomNum}
                isLiked={isLikedByUser(font)}
                isLikePending={isLikePending}
                onLikeClick={handleLikeClick}
                onLikeChange={handleLikeChange}
              />
            ))}
          </AnimatePresence>
        </div>

        {/* 로딩 스켈레톤 */}
        {isLoading && (
          <div className="w-full">
            {Array.from({ length: 20 }, (_, i) => (
              <SkeletonBox key={i} />
            ))}
          </div>
        )}

        {/* 폰트가 없을 때 */}
        {data && fonts.length === 0 && (
          <div className="w-full py-14 flex flex-col justify-center items-center rounded-lg text-theme-h-1 dark:text-theme-w bg-theme-h-e dark:bg-theme-d-3">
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
            <span className="loader w-9 h-9 border-2 border-theme-h-e dark:border-theme-d-6 border-b-theme-h-1 dark:border-b-theme-f-8"></span>
          </div>
        )}
      </div>
    </div>
  );
}
