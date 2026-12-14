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
import { useInfiniteQuery } from "@tanstack/react-query";
import { AnimatePresence } from "motion/react";
import { signOut } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type MouseEvent,
  type RefObject,
} from "react";
import { useCookies } from "react-cookie";
import Motion from "./motion";

/**
 * =====================================================================
 *  상수 선언부
 * =====================================================================
 */
// 상단 네비게이션
const NAV_LINKS = [
  { href: "/", label: "모든 폰트" },
  { href: "/issue", label: "문의하기" },
  { href: "/notices", label: "공지사항" },
];

// 계정 메뉴: 로그인 유저
const USER_LINKS = [
  {
    href: "/user/info",
    label: "프로필 정보",
    icon: "text-base mr-1 bi bi-person-fill-gear",
    mt: "mt-1.5",
  },
  {
    href: "/?filter=liked",
    label: "좋아요 목록",
    icon: "ml-px mr-1.5 fa-regular fa-heart",
    mt: "mt-0.5",
  },
  {
    href: "/user/comments",
    label: "댓글 목록",
    icon: "ml-px mr-1.5 fa-regular fa-comment",
    mt: "mt-1",
  },
];

// 계정 메뉴: 관리자
const ADMIN_LINKS = [
  {
    href: "/admin/font/list",
    label: "폰트 목록",
    icon: "ml-px mr-2 fa-solid fa-a",
    mt: "mt-1.5",
  },
  {
    href: "/admin/font/add",
    label: "폰트 추가",
    icon: "ml-px mr-2 fa-solid fa-a",
    mt: "mt-0.5",
  },
  {
    href: "/admin/font/edit",
    label: "폰트 수정",
    icon: "ml-px mr-2 fa-solid fa-a",
    mt: "mt-0.5",
  },
  {
    href: "/admin/user/list",
    label: "유저 목록",
    icon: "mr-1 text-base bi bi-person-fill-gear",
    mt: "mt-0.5",
  },
  {
    href: "/admin/comment/list",
    label: "댓글 목록",
    icon: "ml-px mr-1.5 fa-regular fa-comment",
    mt: "mt-0.5",
  },
  {
    href: "/admin/issue/list",
    label: "문의 목록",
    icon: "ml-px mr-2 text-xs fa-regular fa-paper-plane",
    mt: "mt-1",
  },
  {
    href: "/admin/notices/add",
    label: "공지 추가",
    icon: "ml-0.5 mr-2 text-xs fa-regular fa-flag",
    mt: "mt-1",
  },
  {
    href: "/admin/notices/list",
    label: "공지 목록",
    icon: "ml-0.5 mr-2 text-xs fa-regular fa-flag",
    mt: "mt-1",
  },
];

/**
 * =====================================================================
 *  유틸 / 커스텀 훅 선언부
 * =====================================================================
 */
/**
 * 쿠키 유효기간 (호출 시점 기준 1달 후)
 * - 모듈 로드 시점에 한 번만 계산하면 오래 켜둔 탭에서 값이 어긋나므로 호출 시 계산
 * @returns {Date}
 */
const getCookieExpires = (): Date => {
  const expires = new Date();
  expires.setMonth(expires.getMonth() + 1);
  return expires;
};

/**
 * 눌림 효과 이벤트 묶음
 * @param {number} scale
 */
const pressEvents = (scale: number) => ({
  onMouseDown: (e: MouseEvent<HTMLElement>) => onMouseDown(e, scale, true),
  onMouseUp,
  onMouseOut,
});

/**
 * 영역 외 클릭 감지 (활성화되어 있을 때만 리스너 등록)
 * @param {RefObject<HTMLElement | null>} ref 트리거와 팝업을 모두 감싸는 요소
 * @param {boolean} active
 * @param {() => void} onClose
 */
function useClickOutside(
  ref: RefObject<HTMLElement | null>,
  active: boolean,
  onClose: () => void,
): void {
  useEffect(() => {
    if (!active) return;

    const handlePointerDown = (e: PointerEvent): void => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [ref, active, onClose]);
}

/**
 * 유저 알림 무한 조회
 * @param {ISessionUser | undefined} user
 */
function useAlerts(user?: ISessionUser) {
  const query = useInfiniteQuery({
    queryKey: ["alerts", user?.id],
    queryFn: async ({ pageParam }): Promise<ISearchUserAlertsRes | null> => {
      if (!user) return null;

      return searchUserAlerts({
        user_id: user.id,
        id: pageParam ? String(pageParam) : "",
        admin: user.id === 1 ? "true" : "false",
        user_email: user.email || "",
        user_auth: user.auth || "",
      });
    },
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (lastPage) => lastPage?.nextId ?? undefined,
    enabled: !!user,
    refetchOnWindowFocus: false,
    staleTime: 15 * 1000,
  });

  const alerts: IAlert[] =
    query.data?.pages.flatMap((page) => page?.alerts ?? []) ?? [];
  const hasUnread =
    query.data?.pages[0]?.alerts.some(
      (alert: IAlert) => alert.alert_read === false,
    ) ?? false;

  return { ...query, alerts, hasUnread };
}

interface IAlertItemProps {
  alert: IAlert;
  onRead: (alertId: number, alertRead: boolean) => void;
}

/**
 * 알럿 컴포넌트
 */
function AlertItem({ alert, onRead }: IAlertItemProps) {
  return (
    <div
      className={`${
        alert.alert_read ? "" : "bg-theme-h-e dark:bg-theme-f-8/10"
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
            {commUtil.maskUserName(alert.sender_name, 1)}
          </span>
          님이 <span className="font-bold">[{alert.alert_page}]</span>에{" "}
          {alert.alert_type === "comment" ? "댓글" : "답글"}을 남겼습니다.
        </div>
        <Link href={alert.alert_link} className="flex flex-col hover:underline">
          <div className="ellipsed-text">{alert.sender_content}</div>
        </Link>
        <div className="text-xs flex gap-2">
          <div className="text-theme-9">
            {commUtil.getTimeDiff(alert.created_at)}
          </div>
          <button
            onClick={() => onRead(alert.alert_id, alert.alert_read)}
            className={
              alert.alert_read
                ? "text-theme-9 cursor-default"
                : "text-theme-h-1 dark:text-theme-f-8 hover:underline"
            }
          >
            {alert.alert_read ? "읽음" : "읽음으로 표시"}
          </button>
        </div>
      </div>
    </div>
  );
}

interface IProps {
  deviceType: "WINDOWS" | "MAC" | "IOS" | "AOS" | null;
  theme?: string | null;
  user?: ISessionUser;
}

/**
 * 헤더 컴포넌트
 */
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
  // 메인페이지 여부
  const isMainPage = pathname === "/";
  // 그라데이션 여부
  const showHeaderGradient = !isMainPage && !pathname?.includes("post");
  // 관리자 여부
  const isAdmin = user?.id === 1;
  // 쿠키
  const [, setCookie, removeCookie] = useCookies<string>([]);
  // 프로필 이미지 (공개 이미지 > 기본 이미지)
  const profileImg =
    user?.public_img && user.protected && user.provider !== "credentials"
      ? user.public_img
      : user?.image;

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  // 컬러 테마
  const [theme, setTheme] = useState(defaultTheme);
  // 메뉴 / 알람 / 검색 팝업 활성화 여부
  const [isMenuActive, setIsMenuActive] = useState<boolean>(false);
  const [isAlertActive, setIsAlertActive] = useState<boolean>(false);
  const [isSearchActive, setIsSearchActive] = useState<boolean>(false);
  // 이전 경로 (경로 변경 감지용)
  const [prevPathname, setPrevPathname] = useState(pathname);

  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  const refMenu = useRef<HTMLDivElement>(null);
  const refAlert = useRef<HTMLDivElement>(null);

  /**
   * =====================================================================
   *  useQuery 선언부
   * =====================================================================
   */
  const {
    alerts,
    hasUnread,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useAlerts(user);

  /**
   * 경로 변경 시 팝업 닫기
   * (useEffect에서 setState 하지 않고 렌더 중 상태 보정)
   */
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setIsMenuActive(false);
    setIsAlertActive(false);
    setIsSearchActive(false);
  }

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  const closeMenu = useCallback(() => setIsMenuActive(false), []);
  const closeAlert = useCallback(() => setIsAlertActive(false), []);

  /**
   * 컬러 테마 변경 이벤트 핸들러
   * @param {ChangeEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const handleThemeChange = (e: ChangeEvent<HTMLInputElement>): void => {
    const isDark = e.target.checked;
    const nextTheme = isDark ? "dark" : "light";

    if (isDark) {
      setCookie("theme", "dark", {
        path: "/",
        expires: getCookieExpires(),
        secure: true,
        sameSite: "lax",
      });
    } else {
      removeCookie("theme", { path: "/" });
    }

    document.documentElement.classList.toggle("dark", isDark);
    document.documentElement.setAttribute("data-color-scheme", nextTheme);
    setTheme(nextTheme);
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
  const handleReadAlert = async (
    alertId: number,
    alertRead: boolean,
  ): Promise<void> => {
    if (alertRead) return;

    try {
      const res = await markAlertAsRead({ alert_id: String(alertId) });
      if (res.ok) refetch();
    } catch {}
  };

  /**
   * 로그인 버튼 클릭 이벤트 핸들러
   * @returns {void}
   */
  const handleLoginClick = (): void => {
    sessionStorage.setItem("login_history", location.href);
  };

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  // 팝업 외 영역 클릭 시 닫기
  useClickOutside(refMenu, isMenuActive, closeMenu);
  useClickOutside(refAlert, isAlertActive, closeAlert);

  // 메뉴가 열려 있을 때 스크롤하면 닫기
  useEffect(() => {
    if (!isMenuActive) return;

    window.addEventListener("scroll", closeMenu, { passive: true });
    return () => window.removeEventListener("scroll", closeMenu);
  }, [isMenuActive, closeMenu]);

  // 폰트 검색 팝업이 열려 있는 동안 body 스크롤 잠금
  useEffect(() => {
    if (!isSearchActive) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isSearchActive]);

  return (
    <>
      <header className="w-full h-16 text-theme-2 dark:text-theme-w">
        {/* 메인 페이지가 아닐 때 헤더 아래 그라데이션 */}
        {showHeaderGradient && (
          <div className="w-full h-4 fixed z-20 left-0 top-16 bg-linear-to-b from-theme-w dark:from-theme-d-2"></div>
        )}

        <div className="w-full h-16 px-4 lg:px-8 fixed right-0 top-0 z-20 flex justify-between items-center bg-theme-w dark:bg-theme-d-2">
          <div className="w-full flex items-center overflow-hidden">
            <Link
              href="/"
              aria-label="logo"
              {...pressEvents(0.9)}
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
                  {NAV_LINKS.map(({ href, label }) => (
                    <Link
                      key={href}
                      href={href}
                      {...pressEvents(0.9)}
                      className={`${
                        pathname === href
                          ? "text-theme-h-1 dark:text-theme-f-8 hover:text-theme-h-1 hover:dark:text-theme-f-8 bg-theme-h-e dark:bg-theme-d-3"
                          : ""
                      } px-3 py-1.5 rounded-lg tlg:text-sm font-medium hover:text-theme-h-1 hover:dark:text-theme-f-8`}
                    >
                      {label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="relative flex shrink-0 items-center">
            <div className="lg:hidden w-4 h-12 absolute z-10 -left-4 top-1/2 -translate-y-1/2 bg-linear-to-l from-theme-w dark:from-theme-d-2"></div>

            {/* 폰트 검색 버튼 */}
            <button
              onClick={() => setIsSearchActive(true)}
              {...pressEvents(0.95)}
              className={`${
                isMainPage ? "hidden" : "flex"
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
                ) : null}
              </div>
            </button>

            {/* 알림 */}
            <div ref={refAlert} className="relative lg:mr-1">
              <input
                onChange={(e) => setIsAlertActive(e.target.checked)}
                checked={isAlertActive}
                id="alert"
                type="checkbox"
                className="hidden peer"
              />
              <label
                htmlFor="alert"
                {...pressEvents(0.85)}
                className="group w-10 h-10 pt-px text-[1.375rem] relative flex justify-center items-center rounded-full cursor-pointer text-theme-h-1 dark:text-theme-f-8 hover:bg-theme-h-e hover:dark:bg-theme-d-3 peer-checked:bg-theme-h-e peer-checked:dark:bg-theme-d-3"
              >
                <i className="bi bi-pin-angle"></i>
                {hasUnread && (
                  <div className="w-1.5 h-1.5 absolute left-1 top-2 rounded-full bg-theme-h-r animate-pulse"></div>
                )}
                <div className="peer-checked:group-hover:hidden w-max absolute z-10 left-1/2 top-11 px-3 py-1.5 text-[0.813rem] leading-none origin-top rounded hidden group-hover:block group-hover:animate-hover-delay bg-theme-h-e dark:bg-theme-d-4 text-theme-h-1 dark:text-theme-f-8 dark:drop-shadow-dark selection:bg-transparent">
                  알림
                </div>
              </label>

              <AnimatePresence>
                {isAlertActive && (
                  <Motion className="w-80 min-h-20 absolute -right-19 lg:-right-22 top-12 py-3 pb-12 rounded-lg drop-shadow-default dark:drop-shadow-dark cursor-default bg-theme-w dark:bg-theme-d-3">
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
                        {alerts.map((alert) => (
                          <AlertItem
                            key={alert.alert_id}
                            alert={alert}
                            onRead={handleReadAlert}
                          />
                        ))}
                      </div>

                      {/* 알림이 없을 때 / 비로그인 */}
                      {!isLoading && alerts.length === 0 && (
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
                            onClick={() => fetchNextPage()}
                            disabled={isFetchingNextPage}
                            className={`${
                              isFetchingNextPage ? "cursor-default" : ""
                            } hover:underline mt-0.5`}
                          >
                            알림 더 보기
                          </button>
                          {isFetchingNextPage && (
                            <span className="loader w-3 h-3 border-2 border-theme-b dark:border-theme-d-6 border-b-theme-h-1 dark:border-b-theme-f-8"></span>
                          )}
                        </div>
                      )}
                    </div>
                  </Motion>
                )}
              </AnimatePresence>
            </div>

            {/* 컬러 테마 */}
            <div className="relative mr-1.5 lg:mr-3">
              <label
                htmlFor="color-theme"
                {...pressEvents(0.85)}
                className="group w-10 h-10 pb-px text-2xl flex justify-center items-center rounded-full cursor-pointer text-theme-h-1 dark:text-theme-f-8 hover:bg-theme-h-e hover:dark:bg-theme-d-3"
              >
                <input
                  onChange={handleThemeChange}
                  defaultChecked={theme === "dark"}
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

            {/* 계정 메뉴 */}
            <div
              ref={refMenu}
              className="relative flex justify-center items-center cursor-pointer"
            >
              <input
                onChange={(e) => setIsMenuActive(e.target.checked)}
                checked={isMenuActive}
                type="checkbox"
                id="account"
                className="peer hidden"
              />
              <label
                htmlFor="account"
                {...pressEvents(0.85)}
                className="w-8 h-8 flex justify-center items-center cursor-pointer text-theme-5 dark:text-theme-w hover:text-theme-2 hover:dark:text-theme-d-c peer-checked:text-theme-2 peer-checked:dark:text-theme-d-c"
              >
                {!user ? (
                  <i className="text-3xl bi bi-person-circle"></i>
                ) : profileImg ? (
                  <div className="w-8 h-8 relative">
                    <Image
                      src={profileImg}
                      alt="유저 프로필 사진"
                      fill
                      sizes="100%"
                      referrerPolicy="no-referrer"
                      className="object-cover rounded-full"
                    />
                  </div>
                ) : null}
              </label>

              <AnimatePresence>
                {isMenuActive && (
                  <Motion className="w-32 absolute right-0 top-10 px-4 py-3 rounded-lg drop-shadow-default dark:drop-shadow-dark cursor-default bg-theme-f dark:bg-theme-d-3">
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

                        {USER_LINKS.map(({ href, label, icon, mt }) => (
                          <Link
                            key={href}
                            href={href}
                            className={`flex items-center hover:text-theme-5 hover:dark:text-theme-d-c ${mt}`}
                          >
                            <i className={icon}></i>
                            {label}
                          </Link>
                        ))}

                        {isAdmin && (
                          <>
                            <div className="w-full h-px bg-theme-b dark:bg-theme-d-6 my-2.5"></div>
                            <div>
                              관리자
                              <span className="text-theme-5 dark:text-theme-d-c">
                                {" "}
                                기능
                              </span>
                            </div>
                            {ADMIN_LINKS.map(({ href, label, icon, mt }) => (
                              <Link
                                key={href}
                                href={href}
                                className={`flex items-center hover:text-theme-5 hover:dark:text-theme-d-c ${mt}`}
                              >
                                <i className={icon}></i>
                                {label}
                              </Link>
                            ))}
                          </>
                        )}

                        <Button height={1.75} marginTop={0.625}>
                          <button
                            onClick={() => signOut()}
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
        handleOpen={() => setIsSearchActive(true)}
        handleClose={() => setIsSearchActive(false)}
      />
    </>
  );
}
