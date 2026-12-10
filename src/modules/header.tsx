"use client";

import {
  markAlertAsRead,
  markAllAlertsAsRead,
  searchUserAlerts,
} from "@/functions/fnApiUser";
import { onMouseDown, onMouseOut, onMouseUp } from "@/libs/common";
import Button from "@/modules/button";
import FontSearch from "@/modules/font/fontSearch";
import { ISearchUserAlertsRes } from "@/types/userTypes";
import commUtil from "@/utils/commUtil";
import { InfiniteData, useInfiniteQuery } from "@tanstack/react-query";
import { throttle } from "lodash";
import { AnimatePresence } from "motion/react";
import { signOut } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import { useCookies } from "react-cookie";
import Motion from "./motion";

// 쿠키 유효기간: 1달
const expires = new Date();
expires.setMonth(expires.getMonth() + 1);
// 경과된 쿠키 유효기간: -1달
const expired = new Date();
expired.setMonth(expired.getMonth() - 1);

interface IProps {
  deviceType: "WINDOWS" | "MAC" | "IOS" | "AOS" | null;
  theme?: string | null;
  user?: ISessionUser;
}

export default function Header(props: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  // props
  const { deviceType, theme: defaultTheme, user } = props;
  // 경로
  const pathname = usePathname();
  // 쿠키
  const [, setCookie] = useCookies<string>([]);

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  // 컬러 테마
  const [theme, setTheme] = useState(defaultTheme);
  // 메뉴 팝업 활성화 여부
  const [isMenuActive, setIsMenuActive] = useState<boolean>(false);
  // 알람 팝업 활성화 여부
  const [isAlertActive, setIsAlertActive] = useState<boolean>(false);
  // 검색 팝업 활성화 여부
  const [isSearchActive, setIsSearchActive] = useState<boolean>(false);

  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  const refMenuDiv = useRef<HTMLDivElement>(null);
  const refMenuLabel = useRef<HTMLLabelElement>(null);
  const refAlertDiv = useRef<HTMLDivElement>(null);
  const refAlertLabel = useRef<HTMLLabelElement>(null);

  /**
   * =====================================================================
   *  useQuery 선언부
   * =====================================================================
   */
  const { isLoading, data, hasNextPage, fetchNextPage, refetch } =
    useInfiniteQuery<
      ISearchUserAlertsRes | null,
      Error,
      InfiniteData<ISearchUserAlertsRes | null>,
      string[],
      number | undefined
    >({
      queryKey: ["alerts"],
      queryFn: async ({ pageParam }): Promise<ISearchUserAlertsRes | null> => {
        if (!user) return null;

        try {
          const res = await searchUserAlerts({
            user_id: user.id,
            id: pageParam ? String(pageParam) : "",
            admin: user.id === 1 ? "true" : "false",
            user_email: user.email || "",
            user_auth: user.auth || "",
          });
          return res;
        } catch {}

        return null;
      },
      initialPageParam: undefined,
      getNextPageParam: (lastPage) => lastPage?.nextId ?? undefined,
      enabled: !!user,
      refetchOnWindowFocus: false,
      staleTime: 15 * 1000,
    });

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 컬러 테마 변경 이벤트 핸들러
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const handleThemeChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    if (e.target.checked) {
      setCookie("theme", "dark", {
        path: "/",
        expires: expires,
        secure: true,
        sameSite: "lax",
      });
      document.documentElement.classList.add("dark");
      document.documentElement.setAttribute("data-color-scheme", "dark");
      setTheme("dark");
    } else {
      setCookie("theme", "light", {
        path: "/",
        expires: expired,
        secure: true,
        sameSite: "lax",
      });
      document.documentElement.classList.remove("dark");
      document.documentElement.setAttribute("data-color-scheme", "light");
      setTheme("light");
    }
  };

  /**
   * 메뉴 활성화 여부 변경 이벤트 핸들러
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const handleMenuChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setIsMenuActive(e.target.checked);
  };

  /**
   * 알림 팝업 활성화 여부 변경 이벤트 핸들러
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const handleAlertChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setIsAlertActive(e.target.checked);
  };

  /**
   * "알림 더 보기" 버튼 클릭 이벤트 핸들러
   * @returns {void}
   */
  const handleMoreAlertClick = (): void => {
    if (hasNextPage) fetchNextPage();
  };

  /**
   * 모든 알림 "읽음 표시"로 변경 이벤트 핸들러
   * @returns {Promise<void>}
   */
  const handleReadAllAlerts = async (): Promise<void> => {
    if (!user) return;

    try {
      const res = await markAllAlertsAsRead({
        recipent_auth: user.provider,
        recipent_email: user.email,
      });
      if (res.ok) refetch();
    } catch {}
  };

  /**
   * 특정 알림 "읽음 표시"로 변경 이벤트 핸들러
   * @param {number} alertId
   * @param {boolean} alertRead
   * @returns {Promise<void>}
   */
  const handleReadAlerts = async (
    alertId: number,
    alertRead: boolean,
  ): Promise<void> => {
    if (alertRead) return;

    try {
      const res = await markAlertAsRead({
        alert_id: String(alertId),
      });
      if (res.ok) refetch();
    } catch {}
  };

  /**
   * 폰트 검색 버튼 클릭 이벤트 핸들러
   * @returns {void}
   */
  const handleFontSearch = (): void => {
    setIsSearchActive(true);
    document.body.style.overflow = "hidden";
  };

  /**
   * 폰트 검색 닫기 버튼 클릭 이벤트 핸들러
   * @returns {void}
   */
  const handleFontSearchClose = (): void => {
    setIsSearchActive(false);
    document.body.style.overflow = "auto";
  };

  /**
   * 로그인 버튼 클릭 이벤트 핸들러
   * @returns {void}
   */
  const handleLoginClick = (): void => {
    sessionStorage.setItem("login_history", location.href);
  };

  /**
   * 로그아웃 버튼 클릭 이벤트 핸들러
   * @returns {void}
   */
  const handleLogout = (): void => {
    signOut();
  };

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  useEffect(() => {
    /**
     * 계정 영역 외 클릭
     * @param {Event} e
     * @returns {void}
     */
    const handleMenuOutside = (e: Event): void => {
      if (
        refMenuDiv?.current &&
        !refMenuDiv.current.contains(e.target as Node) &&
        refMenuLabel?.current &&
        !refMenuLabel.current.contains(e.target as Node)
      ) {
        setIsMenuActive(false);
      }
    };

    /**
     * 알림 영역 외 클릭
     * @param {Event} e
     * @returns {void}
     */
    const handleAlertOutside = (e: Event): void => {
      if (
        refAlertDiv?.current &&
        !refAlertDiv.current.contains(e.target as Node) &&
        refAlertLabel.current &&
        !refAlertLabel.current.contains(e.target as Node)
      ) {
        setIsAlertActive(false);
      }
    };

    /**
     * lodash/throttle을 이용해 스크롤 제어
     * @returns {void}
     */
    const handleScroll = (): void => {
      setIsMenuActive(false);
    };
    const throttledScroll = throttle(handleScroll, 500);

    document.addEventListener("mouseup", handleMenuOutside);
    document.addEventListener("mouseup", handleAlertOutside);
    window.addEventListener("scroll", throttledScroll);
    return () => {
      document.removeEventListener("mouseup", handleMenuOutside);
      document.removeEventListener("mouseup", handleAlertOutside);
      window.removeEventListener("scroll", throttledScroll);
    };
  }, []);
  useEffect(() => {
    setIsMenuActive(false);
    setIsAlertActive(false);
    setIsSearchActive(false);
  }, [pathname]);

  return (
    <>
      <header className="w-full h-16 text-theme-2 dark:text-theme-w">
        {/* 메인 페이지가 아닐 때 헤더 아래 그라데이션 */}
        {pathname !== "/" && !pathname?.includes("post") && (
          <div className="w-full h-4 fixed z-20 left-0 top-16 bg-linear-to-b from-theme-w dark:from-theme-d-2"></div>
        )}

        <div className="w-full h-16 px-4 lg:px-8 fixed right-0 top-0 z-20 flex justify-between items-center bg-theme-w dark:bg-theme-d-2">
          <div className="w-full flex items-center overflow-hidden">
            <Link
              href="/"
              aria-label="logo"
              onMouseDown={(e) => onMouseDown(e, 0.9, true)}
              onMouseUp={onMouseUp}
              onMouseOut={onMouseOut}
              className="relative flex items-center gap-3 shrink-0 text-lg"
            >
              <div className="h-6 relative">
                <img
                  src="/logo.svg"
                  alt="로고"
                  referrerPolicy="no-referrer"
                  className="h-full"
                />
              </div>
              <div className="font-bold tlg:hidden">폰트 아카이브</div>
              <div className="lg:hidden w-4 h-12 absolute z-10 -right-4 top-1/2 -translate-y-1/2 bg-linear-to-r from-theme-w from-50% dark:from-theme-d-2"></div>
            </Link>
            <div className="w-full overflow-x-auto no-scrollbar">
              <div className="w-max mx-6 tlg:mx-4">
                <div className="w-max flex lg:gap-2 items-center">
                  <Link
                    href="/"
                    onMouseDown={(e) => onMouseDown(e, 0.9, true)}
                    onMouseUp={onMouseUp}
                    onMouseOut={onMouseOut}
                    className={`${
                      pathname === "/"
                        ? "text-theme-h-1 dark:text-theme-f-8 hover:text-theme-h-1 hover:dark:text-theme-f-8 bg-theme-h-e dark:bg-theme-d-3"
                        : ""
                    } px-3 py-1.5 rounded-lg tlg:text-sm font-medium hover:text-theme-h-1 hover:dark:text-theme-f-8`}
                  >
                    모든 폰트
                  </Link>
                  <Link
                    href="/issue"
                    onMouseDown={(e) => onMouseDown(e, 0.9, true)}
                    onMouseUp={onMouseUp}
                    onMouseOut={onMouseOut}
                    className={`${
                      pathname === "/issue"
                        ? "text-theme-h-1 dark:text-theme-f-8 hover:text-theme-h-1 hover:dark:text-theme-f-8 bg-theme-h-e dark:bg-theme-d-3"
                        : ""
                    } px-3 py-1.5 rounded-lg tlg:text-sm font-medium hover:text-theme-h-1 hover:dark:text-theme-f-8`}
                  >
                    문의하기
                  </Link>
                  <Link
                    href="/notices"
                    onMouseDown={(e) => onMouseDown(e, 0.9, true)}
                    onMouseUp={onMouseUp}
                    onMouseOut={onMouseOut}
                    className={`${
                      pathname === "/notices"
                        ? "text-theme-h-1 dark:text-theme-f-8 hover:text-theme-h-1 hover:dark:text-theme-f-8 bg-theme-h-e dark:bg-theme-d-3"
                        : ""
                    } px-3 py-1.5 rounded-lg tlg:text-sm font-medium hover:text-theme-h-1 hover:dark:text-theme-f-8`}
                  >
                    공지사항
                  </Link>
                </div>
              </div>
            </div>
          </div>
          <div className="relative flex shrink-0 items-center">
            <div className="lg:hidden w-4 h-12 absolute z-10 -left-4 top-1/2 -translate-y-1/2 bg-linear-to-l from-theme-w dark:from-theme-d-2"></div>
            <button
              onClick={handleFontSearch}
              onMouseDown={(e) => onMouseDown(e, 0.95, true)}
              onMouseUp={onMouseUp}
              onMouseOut={onMouseOut}
              className={`${
                pathname === "/" ? "hidden" : "flex"
              } w-56 tlg:w-8 h-8 lg:pl-10 mr-1.5 lg:mr-3 relative text-sm items-center rounded-lg cursor-pointer text-theme-h-1 dark:text-theme-w hover:text-theme-w hover:dark:text-theme-f-8 bg-theme-h-e dark:bg-theme-d-3 hover:bg-theme-h-1 hover:dark:bg-theme-d-4`}
            >
              <span className="tlg:hidden">폰트 검색하기...</span>
              <i className="text-xs absolute left-1/2 lg:left-4 top-1/2 tlg:-translate-x-1/2 -translate-y-1/2 fa-solid fa-magnifying-glass"></i>
              <div className="lg:flex hidden w-max h-full absolute right-4 justify-center items-center">
                {deviceType === "MAC" ? (
                  <div className="flex justify-center items-center">
                    <i className="text-xs bi bi-command"></i>
                    <span className="text-[13px] ml-px">K</span>
                  </div>
                ) : deviceType === "WINDOWS" ? (
                  <span className="text-[13px]">Ctrl + K</span>
                ) : (
                  <></>
                )}
              </div>
            </button>
            <div className="relative lg:mr-1">
              <input
                onChange={handleAlertChange}
                checked={isAlertActive}
                id="alert"
                type="checkbox"
                className="hidden peer"
              />
              <label
                ref={refAlertLabel}
                htmlFor="alert"
                onMouseDown={(e) => onMouseDown(e, 0.85, true)}
                onMouseUp={onMouseUp}
                onMouseOut={onMouseOut}
                className="group w-10 h-10 pt-px text-[1.375rem] relative flex justify-center items-center rounded-full cursor-pointer text-theme-h-1 dark:text-theme-f-8 hover:bg-theme-h-e hover:dark:bg-theme-d-3 peer-checked:bg-theme-h-e peer-checked:dark:bg-theme-d-3"
              >
                <i className="bi bi-pin-angle"></i>
                {data?.pages[0]?.alerts.some(
                  (alert: IAlert) => alert.alert_read === false,
                ) && (
                  <div className="w-1.5 h-1.5 absolute left-1 top-2 rounded-full bg-theme-h-r animate-pulse"></div>
                )}
                <div className="peer-checked:group-hover:hidden w-max absolute z-10 left-1/2 top-11 px-3 py-1.5 text-[0.813rem] leading-none origin-top rounded hidden group-hover:block group-hover:animate-hover-delay bg-theme-h-e dark:bg-theme-d-4 text-theme-h-1 dark:text-theme-f-8 dark:drop-shadow-dark selection:bg-transparent">
                  알림
                </div>
              </label>

              <AnimatePresence>
                {isAlertActive && (
                  <Motion
                    ref={refAlertDiv}
                    className="w-80 min-h-20 absolute -right-19 lg:-right-22 top-12 py-3 pb-12 rounded-lg drop-shadow-default dark:drop-shadow-dark cursor-default bg-theme-w dark:bg-theme-d-3"
                  >
                    <div className="mb-3 px-4 w-full flex justify-between text-xs">
                      <h2 className="text-base font-medium text-theme-2 dark:text-theme-w">
                        알림
                      </h2>
                      {user && (
                        <button
                          onClick={handleReadAllAlerts}
                          className="text-theme-h-1 dark:text-theme-f-8 hover:underline"
                        >
                          모두 읽음 표시
                        </button>
                      )}
                    </div>
                    <div className="w-full max-h-80 overflow-y-auto custom-sm-scrollbar border-y border-theme-b dark:border-theme-d-6">
                      <div className="w-full text-sm">
                        {data?.pages.map((page) => {
                          return (
                            <React.Fragment
                              key={
                                page?.nextId ? String(page.nextId) : "lastPage"
                              }
                            >
                              {page?.alerts.map((alert: IAlert) => (
                                <div
                                  key={alert.alert_id}
                                  className={`${
                                    alert.alert_read
                                      ? ""
                                      : "bg-theme-h-e dark:bg-theme-f-8/10"
                                  } w-full p-4 flex gap-3 border-b last:border-transparent border-theme-d dark:border-theme-d-4`}
                                >
                                  <div className="relative w-8 h-8 rounded-full shrink-0">
                                    <Image
                                      src={alert.sender_img}
                                      alt="알림 이미지"
                                      fill
                                      sizes="100%"
                                      referrerPolicy="no-referrer"
                                      className="object-cover rounded-full"
                                    />
                                  </div>
                                  <div className="flex flex-col gap-1.5">
                                    <div>
                                      <span className="font-bold">
                                        {commUtil.maskUserName(
                                          alert.sender_name,
                                          1,
                                        )}
                                      </span>
                                      님이{" "}
                                      <span className="font-bold">
                                        [{alert.alert_page}]
                                      </span>
                                      에{" "}
                                      {alert.alert_type === "comment"
                                        ? "댓글"
                                        : "답글"}
                                      을 남겼습니다.
                                    </div>
                                    <Link
                                      href={alert.alert_link}
                                      className="flex flex-col hover:underline"
                                    >
                                      <div className="ellipsed-text">
                                        {alert.sender_content}
                                      </div>
                                    </Link>
                                    <div className="text-xs flex gap-2">
                                      <div className="text-theme-9">
                                        {commUtil.getTimeDiff(alert.created_at)}
                                      </div>
                                      <button
                                        onClick={() =>
                                          handleReadAlerts(
                                            alert.alert_id,
                                            alert.alert_read,
                                          )
                                        }
                                        className={`${
                                          alert.alert_read
                                            ? "text-theme-9 cursor-default"
                                            : "text-theme-h-1 dark:text-theme-f-8 hover:underline"
                                        }`}
                                      >
                                        {alert.alert_read
                                          ? "읽음"
                                          : "읽음으로 표시"}
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </React.Fragment>
                          );
                        })}
                      </div>

                      {/* 알람이 없을 때 */}
                      {data?.pages?.length === 0 && (
                        <div className="w-full h-32 flex justify-center items-center text-sm text-theme-9">
                          {user
                            ? "알림이 없습니다."
                            : "로그인 시 알림을 받을 수 있습니다."}
                        </div>
                      )}

                      {/* 로그인 시 알림을 받을 수 있습니다. */}
                      {!user && (
                        <div className="w-full h-32 flex justify-center items-center text-sm text-theme-9">
                          {user
                            ? "알림이 없습니다."
                            : "로그인 시 알림을 받을 수 있습니다."}
                        </div>
                      )}

                      {/* 알림 더 보기 */}
                      {hasNextPage && (
                        <div className="mt-5 mb-5 w-full flex gap-1.5 justify-center items-center text-sm text-theme-h-1 dark:text-theme-f-8">
                          <button
                            onClick={handleMoreAlertClick}
                            className={`${
                              isLoading && "cursor-default"
                            } hover:underline mt-0.5`}
                          >
                            알림 더 보기
                          </button>
                          {isLoading && (
                            <span className="loader w-3 h-3 border-2 border-theme-b dark:border-theme-d-6 border-b-theme-h-1 dark:border-b-theme-f-8"></span>
                          )}
                        </div>
                      )}
                    </div>
                  </Motion>
                )}
              </AnimatePresence>
            </div>
            <div className="relative mr-1.5 lg:mr-3">
              <label
                htmlFor="color-theme"
                onMouseDown={(e) => onMouseDown(e, 0.85, true)}
                onMouseUp={onMouseUp}
                onMouseOut={onMouseOut}
                className="group w-10 h-10 pb-px text-2xl flex justify-center items-center rounded-full cursor-pointer text-theme-h-1 dark:text-theme-f-8 hover:bg-theme-h-e hover:dark:bg-theme-d-3"
              >
                <input
                  onChange={handleThemeChange}
                  defaultChecked={theme === "dark" ? true : false}
                  type="checkbox"
                  id="color-theme"
                  className="hidden peer"
                />
                <i className="block peer-checked:hidden bi bi-cloud-sun"></i>
                <i className="hidden peer-checked:block bi bi-cloud-moon"></i>
                <div className="w-max absolute z-10 left-1/2 top-11 px-3 py-1.5 text-[0.813rem] leading-none origin-top rounded hidden group-hover:block group-hover:animate-hover-delay bg-theme-h-e dark:bg-theme-d-4 text-theme-h-1 dark:text-theme-f-8 dark:drop-shadow-dark selection:bg-transparent">
                  {theme === "dark" ? "라이트 모드" : "다크 모드"}
                </div>
              </label>
            </div>
            <div className="relative flex justify-center items-center cursor-pointer">
              <input
                onChange={handleMenuChange}
                checked={isMenuActive}
                type="checkbox"
                id="account"
                className="peer hidden"
              />
              <label
                ref={refMenuLabel}
                htmlFor="account"
                onMouseDown={(e) => onMouseDown(e, 0.85, true)}
                onMouseUp={onMouseUp}
                onMouseOut={onMouseOut}
                className="w-8 h-8 flex justify-center items-center cursor-pointer text-theme-5 dark:text-theme-w hover:text-theme-2 hover:dark:text-theme-d-c peer-checked:text-theme-2 peer-checked:dark:text-theme-d-c"
              >
                {!user ? (
                  <i className="text-3xl bi bi-person-circle"></i>
                ) : user.public_img &&
                  user.protected &&
                  user.provider !== "credentials" ? (
                  <div className="w-8 h-8 relative">
                    <Image
                      src={user.public_img}
                      alt="유저 프로필 사진"
                      fill
                      sizes="100%"
                      referrerPolicy="no-referrer"
                      className="object-cover rounded-full"
                    />
                  </div>
                ) : user.image ? (
                  <div className="w-8 h-8 relative">
                    <Image
                      src={user.image}
                      alt="유저 프로필 사진"
                      fill
                      sizes="100%"
                      referrerPolicy="no-referrer"
                      className="object-cover rounded-full"
                    />
                  </div>
                ) : (
                  <></>
                )}
              </label>
              <AnimatePresence>
                {isMenuActive && (
                  <Motion
                    ref={refMenuDiv}
                    className="w-32 absolute right-0 top-10 px-4 py-3 rounded-lg drop-shadow-default dark:drop-shadow-dark cursor-default bg-theme-f dark:bg-theme-d-3"
                  >
                    <Link
                      href="https://github.com/fonts-archive"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center text-sm hover:text-theme-5 hover:dark:text-theme-d-c selection:bg-transparent"
                    >
                      <i className="fa-brands fa-github"></i>
                      <span className="ml-1.5">깃허브</span>
                    </Link>
                    <Link
                      href="/notices"
                      className="flex items-center mt-1.5 text-sm hover:text-theme-5 hover:dark:text-theme-d-c selection:bg-transparent"
                    >
                      <i className="fa-solid fa-bell-concierge"></i>
                      <span className="ml-1.5">공지사항</span>
                    </Link>
                    <Link
                      href="/issue"
                      className="flex items-center mt-1.5 text-sm hover:text-theme-5 hover:dark:text-theme-d-c selection:bg-transparent"
                    >
                      <i className="ml-px mr-px text-xs fa-regular fa-paper-plane"></i>
                      <span className="ml-1.5">문의하기</span>
                    </Link>
                    {!user ? (
                      <Button height={1.75} marginTop={0.625}>
                        <Link
                          href="/user/login"
                          onClick={handleLoginClick}
                          className="w-full h-full flex justify-center items-center text-sm"
                        >
                          로그인
                        </Link>
                      </Button>
                    ) : (
                      <div className="text-sm">
                        <div className="w-full h-px bg-theme-b dark:bg-theme-d-6 my-2.5"></div>
                        <div>
                          {user.name}
                          <span className="text-theme-5 dark:text-theme-d-c">
                            {" "}
                            님,
                          </span>
                        </div>
                        <Link
                          href="/user/info"
                          className="flex items-center mt-1.5 hover:text-theme-5 hover:dark:text-theme-d-c"
                        >
                          <i className="text-base mr-1 bi bi-person-fill-gear"></i>
                          프로필 정보
                        </Link>
                        <Link
                          href="/?filter=liked"
                          className="flex items-center mt-0.5 hover:text-theme-5 hover:dark:text-theme-d-c"
                        >
                          <i className="ml-px mr-1.5 fa-regular fa-heart"></i>
                          좋아요 목록
                        </Link>
                        <Link
                          href="/user/comments"
                          className="flex items-center mt-1 hover:text-theme-5 hover:dark:text-theme-d-c"
                        >
                          <i className="ml-px mr-1.5 fa-regular fa-comment"></i>
                          댓글 목록
                        </Link>
                        {user.id === 1 ? (
                          <>
                            <div className="w-full h-px bg-theme-b dark:bg-theme-d-6 my-2.5"></div>
                            <div>
                              관리자
                              <span className="text-theme-5 dark:text-theme-d-c">
                                {" "}
                                기능
                              </span>
                            </div>
                            <Link
                              href="/admin/font/list"
                              className="flex items-center mt-1.5 hover:text-theme-5 hover:dark:text-theme-d-c"
                            >
                              <i className="ml-px mr-2 fa-solid fa-a"></i>
                              폰트 목록
                            </Link>
                            <Link
                              href="/admin/font/add"
                              className="flex items-center mt-0.5 hover:text-theme-5 hover:dark:text-theme-d-c"
                            >
                              <i className="ml-px mr-2 fa-solid fa-a"></i>
                              폰트 추가
                            </Link>
                            <Link
                              href="/admin/font/edit"
                              className="flex items-center mt-0.5 hover:text-theme-5 hover:dark:text-theme-d-c"
                            >
                              <i className="ml-px mr-2 fa-solid fa-a"></i>
                              폰트 수정
                            </Link>
                            <Link
                              href="/admin/user/list"
                              className="flex items-center mt-0.5 hover:text-theme-5 hover:dark:text-theme-d-c"
                            >
                              <i className="mr-1 text-base bi bi-person-fill-gear"></i>
                              유저 목록
                            </Link>
                            <Link
                              href="/admin/comment/list"
                              className="flex items-center mt-0.5 hover:text-theme-5 hover:dark:text-theme-d-c"
                            >
                              <i className="ml-px mr-1.5 fa-regular fa-comment"></i>
                              댓글 목록
                            </Link>
                            <Link
                              href="/admin/issue/list"
                              className="flex items-center mt-1 hover:text-theme-5 hover:dark:text-theme-d-c"
                            >
                              <i className="ml-px mr-2 text-xs fa-regular fa-paper-plane"></i>
                              문의 목록
                            </Link>
                            <Link
                              href="/admin/notices/add"
                              className="flex items-center mt-1 hover:text-theme-5 hover:dark:text-theme-d-c"
                            >
                              <i className="ml-0.5 mr-2 text-xs fa-regular fa-flag"></i>
                              공지 추가
                            </Link>
                            <Link
                              href="/admin/notices/list"
                              className="flex items-center mt-1 hover:text-theme-5 hover:dark:text-theme-d-c"
                            >
                              <i className="ml-0.5 mr-2 text-xs fa-regular fa-flag"></i>
                              공지 목록
                            </Link>
                          </>
                        ) : (
                          <></>
                        )}
                        <Button height={1.75} marginTop={0.625}>
                          <button
                            onClick={handleLogout}
                            className="w-full h-full flex justify-center items-center text-sm"
                          >
                            로그아웃
                          </button>
                        </Button>
                      </div>
                    )}
                  </Motion>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </header>

      {/* 폰트 검색 */}
      <FontSearch
        deviceType={deviceType}
        isSearchActive={isSearchActive}
        handleOpen={handleFontSearch}
        handleClose={handleFontSearchClose}
      />
    </>
  );
}
