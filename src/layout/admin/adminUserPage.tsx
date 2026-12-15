"use client";

import { onMouseDown, onMouseOut, onMouseUp } from "@/libs/common";
import Button from "@/modules/button";
import TextInput from "@/modules/textInput";
import { Switch } from "@mui/material";
import Image from "next/image";
import Link from "next/link";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import { adminUpdateUserInfo } from "../../functions/fnApiAdmin";

/**
 * =====================================================================
 *  타입 선언부
 * =====================================================================
 */
type TAlertStatus = "" | "success" | "fail";
type TFieldAlert = "" | "empty";

interface IStateMsg {
  state: TFieldAlert;
  msg: string;
}

/**
 * =====================================================================
 *  상수 선언부
 * =====================================================================
 */
// 기본 프로필 이미지 개수
const PROFILE_IMG_COUNT = 6;

// 복사 완료 표시 유지 시간(ms)
const COPY_FEEDBACK_MS = 1000;

const USER_NAME_STATE_MSG: IStateMsg[] = [
  { state: "", msg: "" },
  { state: "empty", msg: "유저 이름을 올바르게 입력해 주세요." },
];

const USER_NAME_REPORT_STATE_MSG: IStateMsg[] = [
  { state: "", msg: "" },
  { state: "empty", msg: "유저 이름 신고 수를 올바르게 입력해 주세요." },
];

const USER_PW_STATE_MSG: IStateMsg[] = [
  { state: "", msg: "" },
  { state: "empty", msg: "비밀번호를 올바르게 입력해 주세요." },
];

/**
 * =====================================================================
 *  유틸 선언부
 * =====================================================================
 */
/**
 * 1 이상 max 이하의 랜덤 정수
 */
const getRandomInt = (max: number): number =>
  Math.floor(Math.random() * max) + 1;

/**
 * 요소 위치로 스크롤
 */
const scrollToElement = (el: HTMLElement): void => {
  window.scrollTo({ top: el.offsetTop, behavior: "smooth" });
};

/**
 * 결과 알럿 배너 컴포넌트
 */
interface IAlertBannerProps {
  status: TAlertStatus;
  onClose: () => void;
}

const AlertBanner = memo(function AlertBanner({
  status,
  onClose,
}: IAlertBannerProps) {
  if (status === "") return null;

  const isSuccess = status === "success";

  return (
    <div
      role="alert"
      className={
        isSuccess
          ? "w-full h-10 px-2.5 mb-3 flex justify-between items-center rounded-lg border-2 border-theme-h-1 dark:border-theme-f-8 text-xs bg-theme-h-1/20 dark:bg-theme-f-8/20"
          : "w-full h-10 px-2.5 mb-3 flex justify-between items-center rounded-lg border-2 border-theme-h-r text-xs bg-theme-h-r/20"
      }
    >
      <div className="flex items-center">
        <i
          className={
            isSuccess
              ? "text-sm text-theme-h-1 dark:text-theme-f-8 fa-regular fa-bell"
              : "text-sm text-theme-h-r fa-regular fa-bell"
          }
        ></i>
        <div className="ml-2">
          {isSuccess
            ? "유저 정보 저장이 완료됐습니다."
            : "유저 정보 저장에 실패했습니다."}
        </div>
      </div>
      <button
        type="button"
        aria-label="알림 닫기"
        onClick={onClose}
        className="flex justify-center items-center cursor-pointer"
      >
        <i className="text-sm fa-solid fa-xmark"></i>
      </button>
    </div>
  );
});

interface IProps {
  user: IUser;
}

export default function AdminUserPage({ user }: IProps) {
  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  // 중복 제출 방지 (state는 다음 렌더링에 반영되므로 ref로 즉시 차단)
  const isSubmittingRef = useRef<boolean>(false);
  // 복사 완료 표시 타이머
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [profileImg, setProfileImg] = useState<string>(user.profile_img);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [alertStatus, setAlertStatus] = useState<TAlertStatus>("");
  const [userNameAlert, setUserNameAlert] = useState<TFieldAlert>("");
  const [userNameReportAlert, setUserNameReportAlert] =
    useState<TFieldAlert>("");
  const [userPwAlert, setUserPwAlert] = useState<TFieldAlert>("");
  const [emailTokenAlert, setEmailTokenAlert] = useState<TFieldAlert>("");
  const [emailCnfm, setEmailCnfm] = useState<boolean>(user.user_email_confirm);
  const [isCopied, setIsCopied] = useState<boolean>(false);

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 변경 이벤트 핸들러
   */
  const handleUserNameChange = useCallback((): void => {
    setUserNameAlert("");
  }, []);

  const handleUserNameReportChange = useCallback((): void => {
    setUserNameReportAlert("");
  }, []);

  const handleUserPwChange = useCallback((): void => {
    setUserPwAlert("");
  }, []);

  const handleEmailTokenChange = useCallback((): void => {
    setEmailTokenAlert("");
  }, []);

  const handleToggleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>): void => {
      setEmailCnfm(e.target.checked);
    },
    [],
  );

  /**
   * 알럿 닫기
   * @returns {void}
   */
  const handleAlertClose = useCallback((): void => {
    setAlertStatus("");
  }, []);

  /**
   * 부적절한 닉네임 클릭 이벤트 핸들러
   * @returns {void}
   */
  const handleBadNickname = (): void => {
    const name = document.getElementById(
      "user-name",
    ) as HTMLInputElement | null;
    const report = document.getElementById(
      "user-name-reported",
    ) as HTMLInputElement | null;

    // 닉네임 변경 및 신고 수 0으로 초기화
    if (name) name.value = `부적절한 닉네임 ${getRandomInt(100)}`;
    if (report) report.value = "0";

    // 값을 채웠으므로 빈 값 알럿 해제
    setUserNameAlert("");
    setUserNameReportAlert("");
  };

  /**
   * 이메일 토큰 복사 이벤트 핸들러
   * @returns {Promise<void>}
   */
  const handleCopyToken = async (): Promise<void> => {
    const input = document.getElementById(
      "user-email-token",
    ) as HTMLInputElement | null;
    const token = input ? input.value : user.user_email_token;

    try {
      await window.navigator.clipboard.writeText(token);
    } catch {
      return;
    }

    setIsCopied(true);

    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => {
      setIsCopied(false);
    }, COPY_FEEDBACK_MS);
  };

  /**
   * 토큰 재생성 이벤트 핸들러
   * @returns {void}
   */
  const handleRegenerateToken = (): void => {
    const input = document.getElementById(
      "user-email-token",
    ) as HTMLInputElement | null;

    if (input) input.value = crypto.randomUUID();

    // 빈 값 알럿 해제
    setEmailTokenAlert("");
  };

  /**
   * 프로필 이미지 랜덤 변경 이벤트 핸들러
   * @returns {void}
   */
  const handleProfileImgChange = (): void => {
    setProfileImg(
      `/fonts-archive-base-profile-img-${getRandomInt(PROFILE_IMG_COUNT)}.svg`,
    );
  };

  /**
   * 유저 상세 정보 저장 이벤트 핸들러
   * - 저장 버튼 클릭과 Enter 키 입력 모두 form submit으로 처리합니다.
   * @param {React.FormEvent<HTMLFormElement>} e
   * @returns {Promise<void>}
   */
  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    e.preventDefault();

    if (isSubmittingRef.current) return;

    const userName = document.getElementById(
      "user-name",
    ) as HTMLInputElement | null;
    const userNameReported = document.getElementById(
      "user-name-reported",
    ) as HTMLInputElement | null;
    const userPw = document.getElementById(
      "user-pw",
    ) as HTMLInputElement | null;
    const userEmailToken = document.getElementById(
      "user-email-token",
    ) as HTMLInputElement | null;

    if (!userName || !userNameReported || !userPw || !userEmailToken) return;

    // 빈 값 유효성 체크
    if (userName.value === "") {
      setUserNameAlert("empty");
      scrollToElement(userName);
      return;
    }

    if (userNameReported.value === "") {
      setUserNameReportAlert("empty");
      scrollToElement(userNameReported);
      return;
    }

    if (userPw.value === "") {
      setUserPwAlert("empty");
      scrollToElement(userPw);
      return;
    }

    if (userEmailToken.value === "") {
      setEmailTokenAlert("empty");
      scrollToElement(userEmailToken);
      return;
    }

    isSubmittingRef.current = true;
    setIsLoading(true);

    try {
      const res = await adminUpdateUserInfo({
        user_no: String(user.user_no),
        profile_img: profileImg,
        user_name: userName.value,
        nickname_reported: userNameReported.value,
        user_pw: userPw.value,
        user_email_confirm: emailCnfm,
        user_email_token: userEmailToken.value,
      });

      setAlertStatus(res.ok ? "success" : "fail");
    } catch {
      setAlertStatus("fail");
    } finally {
      isSubmittingRef.current = false;
      setIsLoading(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  // 언마운트 시 타이머 정리
  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  return (
    <div className="w-full px-4 flex flex-col justify-center items-center text-theme-2 dark:text-theme-w">
      <div className="relative max-w-180 w-full flex flex-col justify-center my-16 lg:my-24 mt-8 lg:mt-16">
        <Link
          href="/admin/user/list"
          className="absolute left-0 -top-10 hidden lg:block border-b border-transparent text-sm text-theme-5 dark:text-theme-d-c hover:text-theme-2 hover:dark:text-theme-w hover:border-b-theme-2 hover:dark:border-b-theme-w"
        >
          <div className="inline-block mr-1">&#60;</div> 유저 관리 페이지로
          돌아가기
        </Link>
        <h2 className="text-2xl font-bold mb-6">유저 정보</h2>
        <div id="success-btn" className="w-full">
          <AlertBanner status={alertStatus} onClose={handleAlertClose} />
        </div>
        <form
          onSubmit={handleSubmit}
          className="w-full p-5 rounded-lg bg-theme-e dark:bg-theme-d-3 drop-shadow-default dark:drop-shadow-dark"
        >
          <div className="flex items-center">
            <div className="relative mr-7">
              <div className="w-20 h-20 relative">
                <Image
                  src={profileImg}
                  alt="Profile image"
                  fill
                  sizes="80px"
                  preload
                  className="object-cover rounded-full"
                />
              </div>
              <button
                type="button"
                onClick={handleProfileImgChange}
                onMouseDown={(e) => onMouseDown(e, 0.95, true)}
                onMouseUp={onMouseUp}
                onMouseOut={onMouseOut}
                className="group absolute top-0 -right-1 w-7 h-7 rounded-full bg-theme-h-1 dark:bg-theme-f-8 text-theme-w dark:text-theme-d-2"
              >
                <i className="text-sm duration-200 group-hover:rotate-90 fa-solid fa-rotate"></i>
                <div className="w-max absolute z-10 left-1/2 -top-8 px-3 py-1.5 text-[0.813rem] leading-none origin-bottom rounded hidden group-hover:block group-hover:animate-hover-delay bg-theme-5 dark:bg-theme-d-4 text-theme-w dark:text-theme-f-8 dark:drop-shadow-dark selection:bg-transparent">
                  이미지 랜덤 변경하기
                </div>
              </button>
            </div>
            <div className="w-[calc(100%-5rem)]">
              <TextInput
                value={String(user.user_no)}
                disabled
                id="user-no"
                label="유저 번호"
              />
              <TextInput
                value={user.user_id}
                disabled
                id="user-id"
                label="유저 ID"
                marginTop={2}
              />
            </div>
          </div>
          <div className="w-full h-px my-6 bg-theme-b dark:bg-theme-d-6"></div>
          <label
            htmlFor="user-name"
            className="mt-8 flex items-center font-medium"
          >
            유저 이름
            <button
              type="button"
              onClick={handleBadNickname}
              onMouseDown={(e) => onMouseDown(e, 0.9, true)}
              onMouseUp={onMouseUp}
              onMouseOut={onMouseOut}
              className="text-sm font-medium rounded-full px-4 py-1.5 ml-3 bg-theme-h-1 dark:bg-theme-f-8 hover:bg-theme-h-0 hover:dark:bg-theme-f-9 text-theme-w dark:text-theme-d-2"
            >
              부적절한 닉네임
            </button>
          </label>
          <TextInput
            onchange={handleUserNameChange}
            state={userNameAlert}
            stateMsg={USER_NAME_STATE_MSG}
            value={user.user_name}
            id="user-name"
            tabindex={1}
            placeholder="유저 이름"
            marginTop={0.5}
          />
          <TextInput
            onchange={handleUserNameReportChange}
            state={userNameReportAlert}
            stateMsg={USER_NAME_REPORT_STATE_MSG}
            value={String(user.nickname_reported || 0)}
            id="user-name-reported"
            tabindex={2}
            placeholder="유저 이름 신고 수"
            label="유저 이름 신고 수"
            marginTop={2}
          />
          <TextInput
            onchange={handleUserPwChange}
            state={userPwAlert}
            stateMsg={USER_PW_STATE_MSG}
            value={user.user_pw}
            id="user-pw"
            tabindex={3}
            placeholder="비밀번호"
            label="비밀번호"
            marginTop={2}
          />
          <div className="mt-8 font-medium">이메일 확인</div>
          <div className="w-max h-12 rounded-lg mt-2 px-3.5 flex items-center text-sm bg-theme-d dark:bg-theme-d-4">
            <div className="mr-1.5">미확인</div>
            <Switch
              checked={emailCnfm}
              onChange={handleToggleChange}
              size="small"
            />
            <div
              className={`${emailCnfm ? "text-theme-h-1 dark:text-theme-f-8" : ""} ml-1.5`}
            >
              확인됨
            </div>
          </div>
          <label
            htmlFor="user-email-token"
            className="mt-8 flex items-center font-medium"
          >
            이메일 토큰
            <button
              type="button"
              onClick={handleCopyToken}
              className="inline-flex items-center ml-2 text-sm text-theme-h-1 dark:text-theme-f-8"
            >
              <span className="hover:underline">복사하기</span>
              {isCopied && <i className="ml-1 fa-solid fa-check"></i>}
            </button>
          </label>
          <div className="relative mt-2">
            <button
              type="button"
              onClick={handleRegenerateToken}
              className="group w-5 h-5 flex justify-center items-center absolute z-10 right-2 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <i className="text-sm text-theme-h-1 dark:text-theme-f-8 duration-200 group-hover:rotate-90 fa-solid fa-rotate"></i>
              <div className="w-max absolute z-10 left-1/2 -top-7 px-3 py-1.5 text-[0.813rem] leading-none origin-bottom rounded hidden group-hover:block group-hover:animate-hover-delay bg-theme-5 dark:bg-theme-d-4 text-theme-w dark:text-theme-f-8 dark:drop-shadow-dark selection:bg-transparent">
                토큰 재생성하기
              </div>
            </button>
            <input
              onChange={handleEmailTokenChange}
              id="user-email-token"
              tabIndex={4}
              defaultValue={user.user_email_token}
              type="text"
              placeholder="이메일 토큰"
              aria-invalid={emailTokenAlert === "empty"}
              className={`${
                emailTokenAlert === "empty"
                  ? "border-theme-h-r focus:border-theme-h-r"
                  : "border-theme-d dark:border-theme-d-4 focus:border-theme-h-1 focus:dark:border-theme-f-8"
              } w-full text-sm px-3.5 py-3 rounded-lg border-2 placeholder-theme-5 dark:placeholder-theme-d-c bg-theme-d dark:bg-theme-d-4`}
            />
          </div>
          {emailTokenAlert === "empty" && (
            <div className="text-xs text-theme-h-r mt-2 ml-4">
              이메일 토큰을 올바르게 입력해 주세요.
            </div>
          )}
          <Button marginTop={1}>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-full"
            >
              {isLoading ? (
                <span className="loader border-2 border-theme-h-e dark:border-theme-d-6 border-b-theme-h-1 dark:border-b-theme-f-8 w-4 h-4"></span>
              ) : (
                "저장하기"
              )}
            </button>
          </Button>
        </form>
      </div>
    </div>
  );
}
