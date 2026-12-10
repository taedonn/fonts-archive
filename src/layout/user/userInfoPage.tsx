"use client";

import AdSense from "@/modules/adSense";
import Button from "@/modules/button";
import ChangePwModal from "@/modules/user/changePwModal";
import DeleteUserModal from "@/modules/user/deleteUserModal";
import dateUtil from "@/utils/dateUtil";
import { Switch } from "@mui/material";
import imageCompression from "browser-image-compression";
import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";
import {
  deleteUserProfileImg,
  updateUserName,
  updateUserPrivacy,
  updateUserProfileImg,
  uploadUserProfileImg,
} from "../../functions/fnApiUser";

interface IProps {
  user: IUser;
}

export default function UserInfoPage(props: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const { user } = props;

  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  const refImg = useRef<HTMLDivElement>(null);
  const refImgPopup = useRef<HTMLDivElement>(null);

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [userName, setUserName] = useState<string>(user.user_name);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [profileImg, setProfileImg] = useState<string>(user.profile_img);
  const [isImgLoading, setIsImgLoading] = useState<boolean>(false);
  const [isImgError, setisImgError] = useState<boolean>(false);
  const [nameVal, setNameVal] = useState<string>("");
  const [nameChk, setNameChk] = useState<string>("");
  const [isProtected, setIsProtected] = useState<boolean>(user.protected);
  const [isProtectedLoading, setIsProtectedLoading] = useState<boolean>(false);
  const [protectedDisplay, setProtectedDisplay] = useState<boolean>(false);
  const [alert, setAlert] = useState<string>("");
  const [alertDisplay, setAlertDisplay] = useState<boolean>(false);
  const [pwModalDisplay, setPwModalDisplay] = useState<boolean>(false);
  const [deleteModalDisplay, setDeleteModalDisplay] = useState<boolean>(false);

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 이름 변경 이벤트 핸들러
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setNameChk("");
    setNameVal(e.target.value);
  };

  /**
   * 사생활 보호 여부 변경 이벤트 핸들러
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {Promise<void>}
   */
  const handlePrivacyChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ): Promise<void> => {
    setIsProtected(e.target.checked);
    setIsProtectedLoading(true);
    setProtectedDisplay(true);

    try {
      await updateUserPrivacy({
        user_no: user.user_no,
        img: e.target.checked ? user.public_img : user.profile_img,
        privacy: e.target.checked,
      });
    } finally {
      setIsProtectedLoading(false);
    }
  };

  /**
   * 이름 변경 이벤트 핸들러
   * @returns {Promise<void>}
   */
  const handleNameClick = async (): Promise<void> => {
    if (nameVal === "") {
      setNameChk("empty");
    } else if (nameVal === userName) {
      setNameChk("exists");
    } else {
      setIsLoading(true);

      try {
        const res = await updateUserName({
          user_no: user.user_no,
          name: nameVal,
        });

        if (res.ok) {
          setUserName(nameVal);
          setAlert("name");
          setAlertDisplay(true);
        }
      } finally {
        setIsLoading(false);
      }
    }
  };

  /**
   * 이름 변경 영역 포커스 시 엔터키 입력 이벤트 핸들러
   * @param {React.KeyboardEvent<HTMLInputElement>} e
   * @returns {Promise<void>}
   */
  const handleNameEnter = async (
    e: React.KeyboardEvent<HTMLInputElement>,
  ): Promise<void> => {
    const keys: any = [];
    keys[e.key] = true;
    if (keys["Enter"]) {
      e.preventDefault();
      handleNameClick();
    }
  };

  /**
   * 알럿창 닫기 이벤트 핸들러
   * @returns {void}
   */
  const handleAlertClose = (): void => {
    setAlertDisplay(false);
  };

  /**
   * 비밀번호 변경 완료 시 알럿창 노출 이벤트 핸들러
   * @returns {void}
   */
  const handlePwChangeOnSuccess = (): void => {
    setAlertDisplay(true);
    setAlert("pw");
  };

  /**
   * 프로필 이미지 삭제 이벤트 핸들러
   * @returns {Promise<void>}
   */
  const deleteImg = async (): Promise<void> => {
    const imgInput = document.getElementById("profile-img") as HTMLInputElement;

    // 사진 변경창 닫기
    imgInput.checked = false;

    // 이미지 로딩 스피너 실행
    setIsImgLoading(true);

    try {
      // 프로필 이미지 제거 후 state에 저장된 프로필 이미지 변경
      const res = await deleteUserProfileImg({
        user_no: user.user_no,
      });

      if (res.ok && res.img) {
        setProfileImg(res.img);
        setisImgError(false);
      } else {
        setisImgError(true);
      }
    } catch {
      setisImgError(true);
    } finally {
      setIsImgLoading(false);
    }
  };

  /**
   * 프로필 이미지 변경 이벤트 핸들러
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {Promise<void>}
   */
  const changeImg = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ): Promise<void> => {
    const imgInput = document.getElementById("profile-img") as HTMLInputElement;

    // 이미지 로딩 스피너 실행
    setIsImgLoading(true);

    // 사진 변경창 닫기
    imgInput.checked = false;

    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      // 이미지 리사이징
      const img = document.createElement("img");
      const selectedImg = e.target.files[0];
      const objectURL = URL.createObjectURL(selectedImg);
      img.onload = async function () {
        // 파일이 jpeg나 png일 경우만 리사이징 함수 적용
        if (file.type === "image/jpeg" || file.type === "image/png") {
          // 파일의 넓이나 높이가 500 초과일 때 리사이징
          if (img.width > 500 || img.height > 500) {
            // 리사이징 옵션
            const resizeOption = { maxWidthOrHeight: 500 };

            // 리사이징 함수
            imageCompression(file, resizeOption)
              .then(function (compressedFile) {
                fnChangeImg(
                  compressedFile,
                  compressedFile.name.split(".").pop() as string,
                );
              })
              .catch((err) => console.log(err));
          } else {
            fnChangeImg(file, file.name.split(".").pop() as string);
          }
        } else {
          fnChangeImg(file, file.name.split(".").pop() as string);
        }

        URL.revokeObjectURL(objectURL);
      };
      img.src = objectURL;
    }
  };

  /**
   * 프로필 이미지 변경 함수
   * @param {File} file
   * @param {string} fileType
   * @returns {Promise<void>}
   */
  const fnChangeImg = async function (
    file: File,
    fileType: string,
  ): Promise<void> {
    try {
      const urlRes = await uploadUserProfileImg({
        file_name: `fonts-archive-user-${user.user_no}-profile-img.` + fileType,
        file_type: file.type,
      });

      if (urlRes.ok && urlRes.url) {
        try {
          // 실제 업로드
          const s3PutOptions = {
            method: "PUT",
            headers: { "Content-Type": file.type },
            body: file,
          };
          const uploadRes = await fetch(urlRes.url, s3PutOptions);

          if (uploadRes.ok) {
            const updateRes = await updateUserProfileImg({
              user_no: user.user_no,
              img_type: fileType,
            });

            if (updateRes.ok && updateRes.url) {
              setProfileImg(updateRes.url);
              setisImgError(false);
            } else {
              setisImgError(true);
            }
          } else {
            setisImgError(true);
          }
        } catch {
          setisImgError(true);
        }
      } else {
        setisImgError(true);
      }
    } catch {
      setisImgError(true);
    } finally {
      setIsImgLoading(false);
    }

    // input 리셋
    const imgInput = document.getElementById(
      "profile-img-upload",
    ) as HTMLInputElement;
    imgInput.value = "";
  };

  const fnChangeImg2 = async function (file: File, fileType: string) {
    const changeImgUrl = "/api/user/updateuserinfo";
    const changeImgOptions = {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "change-img",
        file_name: `fonts-archive-user-${user.user_no}-profile-img.` + fileType,
        file_type: file.type,
      }),
    };

    await fetch(changeImgUrl, changeImgOptions)
      .then((res) => res.json())
      .then(async (data) => {
        // s3 업로드
        const s3PutOptions = {
          method: "PUT",
          headers: { "Content-Type": file.type },
          body: file,
        };

        await fetch(data.url, s3PutOptions)
          .then(async () => {
            const prismaPostUrl = "/api/user/updateuserinfo";
            const prismaPostOptions = {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                action: "upload-img-on-prisma",
                user_no: user.user_no,
                img_type: fileType,
              }),
            };

            await fetch(prismaPostUrl, prismaPostOptions)
              .then((res) => res.json())
              .then((data) => {
                // 프로필 이미지 변경
                setProfileImg(data.url);
                setIsImgLoading(false);
                setisImgError(false);
              })
              .catch((err) => {
                console.log(err);
                setIsImgLoading(false);
                setisImgError(true);
              });
          })
          .catch((err) => {
            console.log(err);
            setIsImgLoading(false);
            setisImgError(true);
          });
      })
      .catch((err) => {
        console.log(err);
        setIsImgLoading(false);
        setisImgError(true);
      });

    // input 리셋
    const imgInput = document.getElementById(
      "profile-img-upload",
    ) as HTMLInputElement;
    imgInput.value = "";
  };

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  useEffect(() => {
    /**
     * 프로필 이미지 영역 외 클릭 이벤트 핸들러
     * @param {Event} e
     * @returns {void}
     */
    const handleClickOutside = (e: Event): void => {
      const imgInput = document.getElementById(
        "profile-img",
      ) as HTMLInputElement;
      if (
        refImg?.current &&
        !refImg.current.contains(e.target as Node) &&
        refImgPopup.current &&
        !refImgPopup.current.contains(e.target as Node)
      ) {
        imgInput.checked = false;
      }
    };

    document.addEventListener("mouseup", handleClickOutside);
    return () => document.removeEventListener("mouseup", handleClickOutside);
  }, []);

  return (
    <>
      <form
        onSubmit={(e) => e.preventDefault()}
        className="w-full flex flex-col justify-center items-center text-theme-2 dark:text-theme-w"
      >
        {/* Google AdSense */}
        <div className="hidden lg:flex fixed left-8 top-40">
          <AdSense
            pc={{
              style: "display: inline-block; width: 160px; height: 600px;",
              client: "ca-pub-7819549426971576",
              slot: "3299140583",
            }}
            mobile={{
              style: "display: inline-block; width: 160px; height: 600px;",
              client: "ca-pub-7819549426971576",
              slot: "3299140583",
            }}
            marginLeft={2}
          />
        </div>

        {/* Google AdSense */}
        <div className="hidden lg:flex fixed right-8 top-40">
          <AdSense
            pc={{
              style: "display: inline-block; width: 160px; height: 600px;",
              client: "ca-pub-7819549426971576",
              slot: "3299140583",
            }}
            mobile={{
              style: "display: inline-block; width: 160px; height: 600px;",
              client: "ca-pub-7819549426971576",
              slot: "3299140583",
            }}
            marginRight={2}
          />
        </div>
        <div className="w-90 flex flex-col justify-center items-start my-16 lg:my-24 mt-8 lg:mt-16">
          <h2 className="text-2xl font-bold mb-6">프로필 정보</h2>
          <div className="w-full flex items-end gap-3 mb-3">
            {user.auth === "credentials" ? (
              <div className="text-sm text-theme-5 dark:text-theme-d-c">
                {dateUtil.setDate(user.updated_at, "YYYY.MM.DD HH:mm")}에
                마지막으로 수정됨
              </div>
            ) : (
              <div className="text-sm text-theme-5 dark:text-theme-d-c">
                {dateUtil.setDate(user.created_at, "YYYY.MM.DD HH:mm")}에 생성됨
              </div>
            )}
          </div>
          {alertDisplay ? (
            alert === "name" ? (
              <div className="w-full h-10 px-2.5 mb-3 flex justify-between items-center rounded-lg border-2 border-theme-h-1 dark:border-theme-f-8 text-xs bg-theme-h-1/20 dark:bg-theme-f-8/20">
                <div className="flex items-center">
                  <i className="text-sm text-theme-h-1 dark:text-theme-f-8 fa-regular fa-bell"></i>
                  <div className="ml-2">이름이 변경되었습니다.</div>
                </div>
                <div
                  onClick={handleAlertClose}
                  className="flex justify-center items-center cursor-pointer"
                >
                  <i className="text-sm fa-solid fa-xmark"></i>
                </div>
              </div>
            ) : alert === "pw" ? (
              <>
                <div className="w-full h-10 px-2.5 mb-3 flex justify-between items-center rounded-lg border-2 border-theme-h-1 dark:border-theme-f-8 text-xs bg-theme-h-1/20 dark:bg-theme-f-8/20">
                  <div className="flex items-center">
                    <i className="text-sm text-theme-h-1 dark:text-theme-f-8 fa-regular fa-bell"></i>
                    <div className="ml-2">비밀번호가 변경되었습니다.</div>
                  </div>
                  <div
                    onClick={handleAlertClose}
                    className="flex justify-center items-center cursor-pointer"
                  >
                    <i className="text-sm fa-solid fa-xmark"></i>
                  </div>
                </div>
              </>
            ) : (
              <></>
            )
          ) : (
            <></>
          )}
          <div className="w-full p-5 rounded-lg bg-theme-e dark:bg-theme-d-3 drop-shadow-default dark:drop-shadow-dark">
            {user.auth !== "credentials" && (
              <div className="text-xs lg:text-sm h-8 lg:h-10 px-3 mb-4 flex items-center rounded-lg border-2 border-theme-h-1 dark:border-theme-f-8 bg-theme-h-1/20 dark:bg-theme-f-8/20">
                <div className="mr-0.5 font-bold">
                  [
                  {user.auth === "google"
                    ? "Google"
                    : user.auth === "kakao"
                      ? "카카오"
                      : user.auth === "github"
                        ? "GitHub"
                        : user.auth === "naver"
                          ? "네이버"
                          : ""}
                  ]
                </div>
                에서 연동 중
              </div>
            )}
            <div className="flex items-center">
              <div ref={refImg} className="relative">
                <input
                  className="peer hidden"
                  id="profile-img"
                  type="checkbox"
                />
                <label
                  className="w-14 h-14 block relative cursor-pointer overflow-hidden"
                  htmlFor="profile-img"
                >
                  {!isImgLoading ? (
                    <Image
                      src={
                        user.auth !== "credentials" && isProtected
                          ? user.public_img
                          : profileImg
                      }
                      alt="Profile image"
                      fill
                      sizes="100%"
                      priority
                      referrerPolicy="no-referrer"
                      className="object-cover rounded-full"
                    />
                  ) : (
                    <div className="w-full h-full rounded-full flex items-center bg-theme-d dark:bg-theme-d-4">
                      <div className="img-loader"></div>
                    </div>
                  )}
                  {user.auth === "credentials" && (
                    <div className="w-5 h-4.5 flex justify-center items-center absolute z-10 left-0.5 bottom-0.5 rounded-md bg-theme-h-1 dark:bg-theme-f-8 text-theme-w dark:text-theme-d-2">
                      <i className="text-[0.625rem] fa-solid fa-pen"></i>
                    </div>
                  )}
                </label>
                {user.auth === "credentials" && (
                  <div
                    ref={refImgPopup}
                    className='w-max hidden peer-checked:block absolute left-7.5 -bottom-2.5 -translate-x-1/2 translate-y-full rounded-lg after:content-[""] after:w-2 after:h-2 after:absolute after:left-1/4 after:-top-1 after:-translate-x-1/2 after:rotate-45 drop-shadow-default dark:drop-shadow-dark bg-theme-d dark:bg-theme-d-4 dark:text-theme-w after:bg-theme-d after:dark:bg-theme-d-4'
                  >
                    <div className="flex">
                      <input
                        onChange={changeImg}
                        className="hidden"
                        type="file"
                        accept="image/*"
                        id="profile-img-upload"
                      />
                      <label
                        className="w-full relative z-10 text-xs leading-none rounded-t-lg pl-3 pr-3.5 pt-2.5 pb-2 hover:bg-theme-h-1 hover:dark:bg-theme-f-8 hover:text-theme-w hover:dark:text-theme-d-2 cursor-pointer"
                        htmlFor="profile-img-upload"
                      >
                        사진 변경
                      </label>
                    </div>
                    <button
                      onClick={deleteImg}
                      className="w-full text-xs leading-none rounded-b-lg pl-3 pr-3.5 pt-2 pb-2.5 hover:bg-theme-h-1 hover:dark:bg-theme-f-8 hover:text-theme-w hover:dark:text-theme-d-2 cursor-pointer"
                    >
                      사진 제거
                    </button>
                  </div>
                )}
              </div>
              <div className="ml-4">
                <h2 className="mr-px font-bold">프로필 이미지</h2>
                <div className="mt-1.5 text-xs font-normal leading-none break-keep text-theme-5 dark:text-theme-d-c">
                  {user.auth === "credentials" ? (
                    <>
                      <h3 className="flex mb-0.5 leading-normal">
                        <div className="w-0.5 h-0.5 mr-1 mt-2 rounded-full bg-theme-5 dark:bg-theme-d-c"></div>
                        500px보다 큰 이미지는 축소되어 업로드됩니다.
                      </h3>
                      <h3 className="flex leading-normal">
                        <div className="w-0.5 h-0.5 mr-1 mt-2 shrink-0 rounded-full bg-theme-5 dark:bg-theme-d-c"></div>
                        업로드된 이미지는 다음 로그인부터 적용됩니다.
                      </h3>
                    </>
                  ) : (
                    <>
                      <h3 className="flex leading-normal">
                        <div className="w-0.5 h-0.5 mr-1 mt-2 shrink-0 rounded-full bg-theme-5 dark:bg-theme-d-c"></div>
                        SNS 계정의 프로필 이미지가 표시됩니다.
                      </h3>
                      <h3 className="flex leading-normal">
                        <div className="w-0.5 h-0.5 mr-1 mt-2 shrink-0 rounded-full bg-theme-5 dark:bg-theme-d-c"></div>
                        사생활 보호 중일 시, 랜덤 이미지가 표시됩니다.
                      </h3>
                    </>
                  )}
                </div>
              </div>
            </div>
            {isImgError && (
              <span className="block text-xs text-theme-h-r mt-3">
                이미지 업로드에 실패했습니다. 잠시 후 다시 시도해 주세요.
              </span>
            )}
            {user.auth !== "credentials" && (
              <>
                <h2 className="mt-8 font-medium">사생활 보호</h2>
                <div className="mt-1.5 text-xs text-theme-5 dark:text-theme-d-c">
                  <div className="flex items-start leading-normal">
                    <div className="w-0.5 h-0.5 mr-1 mt-2 shrink-0 rounded-full bg-theme-5 dark:bg-theme-d-c"></div>
                    프로필 이미지와 이름을 숨깁니다.
                  </div>
                  <div className="flex items-start leading-normal">
                    <div className="w-0.5 h-0.5 mr-1 mt-2 shrink-0 rounded-full bg-theme-5 dark:bg-theme-d-c"></div>
                    변경 시, 다음 로그인부터 적용됩니다.
                  </div>
                </div>
                <div className="mt-2 flex gap-4 items-center">
                  <div className="w-max h-12 rounded-lg px-6 flex items-center text-sm bg-theme-d dark:bg-theme-d-4">
                    <div className="mr-3">미보호</div>
                    <Switch
                      checked={isProtected}
                      onChange={handlePrivacyChange}
                      size="small"
                    />
                    <div
                      className={`${
                        isProtected ? "text-theme-h-1 dark:text-theme-f-8" : ""
                      } ml-3`}
                    >
                      보호중
                    </div>
                  </div>
                  {isProtectedLoading ? (
                    <span className="loader w-4 h-4 border-2 border-theme-b dark:border-theme-d-6 border-b-theme-h-1 dark:border-b-theme-f-8"></span>
                  ) : !isProtectedLoading && protectedDisplay ? (
                    <div className="animate-fade-in-time-out text-xs text-theme-h-1 dark:text-theme-f-8">
                      <i className="mr-1.5 fa-solid fa-check"></i>
                      업데이트 성공
                    </div>
                  ) : (
                    <></>
                  )}
                </div>
              </>
            )}
            <div className="w-full h-px bg-theme-b dark:bg-theme-d-6 my-6"></div>
            <label htmlFor="name" className="block font-medium ml-px">
              이름
            </label>
            {user.auth === "credentials" ? (
              <div className="w-full flex justify-between items-center mt-2">
                <input
                  onChange={handleNameChange}
                  onKeyDown={handleNameEnter}
                  type="text"
                  tabIndex={1}
                  autoComplete="on"
                  defaultValue={user.user_name}
                  placeholder="홍길동"
                  className={`${
                    nameChk === ""
                      ? "border-theme-d dark:border-theme-d-4 focus:border-theme-h-1 focus:dark:border-theme-f-8"
                      : "border-theme-h-r focus:border-theme-h-r"
                  } w-[calc(100%-84px)] px-3.5 py-3 rounded-lg border-2 placeholder-theme-5 dark:placeholder-theme-d-c bg-theme-d dark:bg-theme-d-4`}
                />
                <div className="w-19">
                  <Button>
                    <button
                      onClick={handleNameClick}
                      className="w-full h-full flex justify-center items-center text-sm"
                    >
                      {isLoading === true ? (
                        <span className="loader border-2 border-theme-h-e dark:border-theme-d-6 border-b-theme-h-1 dark:border-b-theme-f-8 w-4 h-4"></span>
                      ) : (
                        "변경하기"
                      )}
                    </button>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="w-full text-sm mt-2 px-3.5 py-3 rounded-lg border-2 placeholder-theme-5 dark:placeholder-theme-d-c border-theme-d dark:border-theme-d-4 bg-theme-d dark:bg-theme-d-4 cursor-default">
                {user.user_name}
              </div>
            )}
            {nameChk === "empty" ? (
              <span className="block text-xs text-theme-h-r mt-2 ml-4">
                이름을 입력해 주세요.
              </span>
            ) : nameChk === "exists" ? (
              <span className="block text-xs text-theme-h-r mt-2 ml-4">
                이미 사용중인 이름입니다.
              </span>
            ) : (
              <></>
            )}
            <div className="block font-medium mt-8 ml-px">아이디</div>
            <div className="w-full mt-2 px-3.5 py-3 rounded-lg border-2 border-transparent text-theme-2 dark:text-theme-w bg-theme-d dark:bg-theme-d-4 cursor-default">
              {user.user_id}
            </div>
            {user.auth === "credentials" && (
              <>
                <div className="w-full h-px bg-theme-b dark:bg-theme-d-6 my-6"></div>
                <h2 className="font-medium text-theme-2 dark:text-theme-w mb-2">
                  비밀번호 변경
                </h2>
                <div className="w-full flex justify-start items-start mb-1.5 text-xs text-theme-5 dark:text-theme-d-c">
                  <i className="text-xs mr-2 text-theme-h-1 dark:text-theme-f-8 fa-regular fa-bell"></i>
                  <div>
                    영문, 숫자, 특수문자 포함 8~20자를 조합해 만들어 주세요.
                  </div>
                </div>
                <div className="w-full flex justify-start items-start mb-3 text-xs text-theme-5 dark:text-theme-d-c">
                  <i className="text-xs mr-2 text-theme-h-1 dark:text-theme-f-8 fa-regular fa-bell"></i>
                  <div>비밀번호 변경 완료 시, 비밀번호는 즉시 변경됩니다.</div>
                </div>
                <div className="w-full flex justify-between items-center mt-2">
                  <input
                    type="password"
                    id="pw"
                    tabIndex={2}
                    autoComplete="on"
                    defaultValue={user.user_pw}
                    disabled
                    className="text-theme-2 dark:text-theme-w w-[calc(100%-84px)] text-sm px-3.5 py-3 rounded-lg border-2 border-transparent bg-theme-d dark:bg-theme-d-4"
                  />
                  <div className="w-19">
                    <Button>
                      <button
                        onClick={() => setPwModalDisplay(true)}
                        className="w-full h-full flex justify-center items-center text-sm"
                      >
                        변경하기
                      </button>
                    </Button>
                  </div>
                </div>
              </>
            )}
            <div className="w-full h-px bg-theme-b dark:bg-theme-d-6 my-6"></div>
            <h2 className="font-medium text-theme-2 dark:text-theme-w mb-2">
              회원 탈퇴
            </h2>
            <div className="w-full flex justify-start items-start mb-1.5 text-xs text-theme-5 dark:text-theme-d-c">
              <i className="text-xs mr-2 text-theme-h-r fa-regular fa-bell"></i>
              <div>탈퇴 시 계정의 모든 정보는 삭제됩니다.</div>
            </div>
            <div className="w-full flex justify-start items-start mb-3 text-xs text-theme-5 dark:text-theme-d-c">
              <i className="text-xs mr-2 text-theme-h-r fa-regular fa-bell"></i>
              <div>재가입 시에도 삭제된 정보는 복구되지 않습니다.</div>
            </div>
            <Button color="red">
              <button
                onClick={() => setDeleteModalDisplay(true)}
                className="w-full h-full flex justify-center items-center"
              >
                회원 탈퇴하기
              </button>
            </Button>
          </div>
        </div>
      </form>

      {/* 비밀번호 변경 모달창 */}
      <ChangePwModal
        display={pwModalDisplay}
        setDisplay={setPwModalDisplay}
        success={handlePwChangeOnSuccess}
        id={user.user_id}
        auth={user.auth}
      />

      {/* 회원 탈퇴 모달창 */}
      <DeleteUserModal
        display={deleteModalDisplay}
        setDisplay={setDeleteModalDisplay}
        user={user}
      />
    </>
  );
}
