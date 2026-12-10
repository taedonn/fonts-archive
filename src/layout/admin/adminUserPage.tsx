"use client";

import { onMouseDown, onMouseOut, onMouseUp } from "@/libs/common";
import Button from "@/modules/button";
import TextInput from "@/modules/textInput";
import { Switch } from "@mui/material";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { adminUpdateUserInfo } from "../../functions/fnApiAdmin";

interface IProps {
  user: IUser;
}

export default function AdminUserPage(props: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const { user } = props;

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [profileImg, setProfileImg] = useState<string>(user.profile_img);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<string>("");
  const [userNameAlert, setUserNameAlert] = useState<string>("");
  const [userNameReportAlert, setUserNameReportAlert] = useState<string>("");
  const [userPwAlert, setUserPwAlert] = useState<string>("");
  const [emailCnfm, setEmailCnfm] = useState<boolean>(user.user_email_confirm);
  const [emailTokenAlert, setEmailTokenAlert] = useState<boolean>(false);

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 변경 이벤트 핸들러
   */
  const handleUserNameChange = () => {
    setUserNameAlert("");
  };
  const handleUserNameReportChange = () => {
    setUserNameReportAlert("");
  };
  const handleUserPwChange = () => {
    setUserPwAlert("");
  };
  const handleEmailTokenChange = () => {
    setEmailTokenAlert(false);
  };
  const handleToggleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmailCnfm(e.target.checked);
  };

  /**
   * 부적절한 아이디 클릭 이벤트 핸들러
   * @returns {void}
   */
  const changeNickname = (): void => {
    // 아이디 변경
    const name = document.getElementById("user-name") as HTMLInputElement;
    name.value = "부적절한 닉네임 " + (Math.floor(Math.random() * 100) + 1);

    // 닉네임 신고 수 0으로 초기화
    const report = document.getElementById(
      "user-name-reported",
    ) as HTMLInputElement;
    report.value = "0";
  };

  /**
   * 예시 복사 이벤트 핸들러
   * @param {React.MouseEvent} e
   * @returns {void}
   */
  const copyOnClick = (e: React.MouseEvent): void => {
    const btn = document.getElementById(
      e.currentTarget.id,
    ) as HTMLButtonElement;
    const copyBtn = btn.getElementsByClassName("copy_btn")[0] as HTMLLIElement;

    window.navigator.clipboard.writeText(btn.value);

    copyBtn.style.display = "block";
    setTimeout(function () {
      copyBtn.style.display = "none";
    }, 1000);
  };

  /**
   * 토큰 재생성 이벤트 핸들러
   * @returns {void}
   */
  const regenerateToken = (): void => {
    // 토큰 생성
    const newToken = crypto.randomUUID();

    // input value값 변경
    const input = document.getElementById(
      "user-email-token",
    ) as HTMLInputElement;
    input.value = newToken;

    // 알럿이 체크되어 있으면 체크 해제
    setEmailTokenAlert(false);
  };

  /**
   * 이미지 랜덤 변경 이벤트 핸들러
   * @returns {void}
   */
  const changeProfileImg = (): void => {
    const randomProfileImg =
      "/fonts-archive-base-profile-img-" +
      (Math.floor(Math.random() * 6) + 1) +
      ".svg";
    setProfileImg(randomProfileImg);
  };

  /**
   * 저장 완료/실패 시 알럿 숨김 처리 이벤트 핸들러
   * @returns {void}
   */
  const handleSuccessBtnClose = (): void => {
    setIsSuccess("");
  };

  /**
   * 유저 상세 정보 저장 이벤트 핸들러
   * @returns {Promise<void>}
   */
  const saveUserInfo = useCallback(async (): Promise<void> => {
    const userNo = document.getElementById("user-no") as HTMLInputElement;
    const userName = document.getElementById("user-name") as HTMLInputElement;
    const userNameReported = document.getElementById(
      "user-name-reported",
    ) as HTMLInputElement;
    const userPw = document.getElementById("user-pw") as HTMLInputElement;
    const userEmailToken = document.getElementById(
      "user-email-token",
    ) as HTMLInputElement;

    // 빈 값 유효성 체크
    if (userName.value === "") {
      setUserNameAlert("empty");
      window.scrollTo({ top: userName.offsetTop, behavior: "smooth" });
    } else if (userNameReported.value === "") {
      setUserNameReportAlert("empty");
      window.scrollTo({ top: userNameReported.offsetTop, behavior: "smooth" });
    } else if (userPw.value === "") {
      setUserPwAlert("empty");
      window.scrollTo({ top: userPw.offsetTop, behavior: "smooth" });
    } else if (userEmailToken.value === "") {
      setEmailTokenAlert(true);
      window.scrollTo({ top: userEmailToken.offsetTop, behavior: "smooth" });
    } else {
      setIsLoading(true);

      try {
        const res = await adminUpdateUserInfo({
          user_no: userNo.value,
          profile_img: profileImg,
          user_name: userName.value,
          nickname_reported: userNameReported.value,
          user_pw: userPw.value,
          user_email_confirm: emailCnfm,
          user_email_token: userEmailToken.value,
        });

        if (res.ok) {
          setIsSuccess("success");
        } else {
          setIsSuccess("fail");
        }
      } catch {
        setIsSuccess("fail");
      } finally {
        setIsLoading(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  }, [profileImg, emailCnfm, adminUpdateUserInfo]);

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  useEffect(() => {
    const handleKeydown = (e: KeyboardEvent): void => {
      if (e.key === "Enter") {
        e.preventDefault();
        saveUserInfo();
      }
    };

    window.addEventListener("keydown", handleKeydown);
    return () => window.removeEventListener("keydown", handleKeydown);
  }, [saveUserInfo]);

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
          {isSuccess === "success" ? (
            <>
              <div className="w-full h-10 px-2.5 mb-3 flex justify-between items-center rounded-lg border-2 border-theme-h-1 dark:border-theme-f-8 text-xs bg-theme-h-1/20 dark:bg-theme-f-8/20">
                <div className="flex items-center">
                  <i className="text-sm text-theme-h-1 dark:text-theme-f-8 fa-regular fa-bell"></i>
                  <div className="ml-2">유저 정보 저장이 완료됐습니다.</div>
                </div>
                <div
                  onClick={handleSuccessBtnClose}
                  className="flex justify-center items-center cursor-pointer"
                >
                  <i className="text-sm fa-solid fa-xmark"></i>
                </div>
              </div>
            </>
          ) : isSuccess === "fail" ? (
            <>
              <div className="w-full h-10 px-2.5 mb-3 flex justify-between items-center rounded-lg border-2 border-theme-h-r text-xs bg-theme-h-r/20">
                <div className="flex items-center">
                  <i className="text-sm text-theme-h-r fa-regular fa-bell"></i>
                  <div className="ml-2">유저 정보 저장에 실패했습니다.</div>
                </div>
                <div
                  onClick={handleSuccessBtnClose}
                  className="flex justify-center items-center cursor-pointer"
                >
                  <i className="text-sm fa-solid fa-xmark"></i>
                </div>
              </div>
            </>
          ) : (
            <></>
          )}
        </div>
        <div className="w-full p-5 rounded-lg bg-theme-e dark:bg-theme-d-3 drop-shadow-default dark:drop-shadow-dark">
          <div className="flex items-center">
            <div className="relative mr-7">
              <div className="w-20 h-20 relative">
                <Image
                  src={profileImg}
                  alt="Profile image"
                  fill
                  sizes="100%"
                  priority
                  className="object-cover rounded-full"
                />
              </div>
              <button
                onClick={changeProfileImg}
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
              onClick={changeNickname}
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
            stateMsg={[
              { state: "", msg: "" },
              {
                state: "empty",
                msg: "유저 이름을 올바르게 입력해 주세요.",
              },
            ]}
            value={user.user_name}
            id="user-name"
            tabindex={1}
            placeholder="유저 이름"
            marginTop={0.5}
          />
          <TextInput
            onchange={handleUserNameReportChange}
            state={userNameReportAlert}
            stateMsg={[
              { state: "", msg: "" },
              {
                state: "empty",
                msg: "유저 이름 신고 수를 올바르게 입력해 주세요.",
              },
            ]}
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
            stateMsg={[
              { state: "", msg: "" },
              { state: "empty", msg: "비밀번호를 올바르게 입력해 주세요." },
            ]}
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
              defaultChecked={user.user_email_confirm}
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
              id="token-copy"
              onClick={copyOnClick}
              value={user.user_email_token}
              className="inline-flex items-center ml-2 text-sm text-theme-h-1 dark:text-theme-f-8"
            >
              <span className="hover:underline">복사하기</span>
              <i className="copy_btn hidden ml-1 fa-solid fa-check"></i>
            </button>
          </label>
          <div className="relative mt-2">
            <button
              onClick={regenerateToken}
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
              className={`w-full ${
                emailTokenAlert
                  ? "border-theme-h-r focus:border-theme-h-r"
                  : "border-theme-d dark:border-theme-d-4 focus:border-theme-h-1 focus:dark:border-theme-f-8"
              } w-full text-sm px-3.5 py-3 rounded-lg border-2 placeholder-theme-5 dark:placeholder-theme-d-c bg-theme-d dark:bg-theme-d-4`}
            />
          </div>
          {emailTokenAlert ? (
            <div className="text-xs text-theme-h-r mt-2 ml-4">
              이메일 토큰을 올바르게 입력해 주세요.
            </div>
          ) : (
            <></>
          )}
          <Button marginTop={1}>
            <button onClick={saveUserInfo} className="w-full h-full">
              {isLoading ? (
                <span className="loader border-2 border-theme-h-e dark:border-theme-d-6 border-b-theme-h-1 dark:border-b-theme-f-8 w-4 h-4"></span>
              ) : (
                <>저장하기</>
              )}
            </button>
          </Button>
        </div>
      </div>
    </div>
  );
}
