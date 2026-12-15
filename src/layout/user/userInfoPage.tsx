"use client";

import AdSense from "@/modules/adSense";
import Button from "@/modules/button";
import Motion from "@/modules/motion";
import ChangePwModal from "@/modules/user/changePwModal";
import DeleteUserModal from "@/modules/user/deleteUserModal";
import dateUtil from "@/utils/dateUtil";
import { Switch } from "@mui/material";
import imageCompression from "browser-image-compression";
import { AnimatePresence } from "motion/react";
import Image from "next/image";
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useTransition,
} from "react";
import {
  deleteUserProfileImg,
  updateUserName,
  updateUserPrivacy,
  updateUserProfileImg,
  uploadUserProfileImg,
} from "../../functions/fnApiUser";

/**
 * =====================================================================
 *  상수 선언부
 * =====================================================================
 */
// 프로필 이미지 리사이징 기준 (px)
const PROFILE_IMG_MAX_SIZE = 500;

// 연동 서비스 표시명
const AUTH_LABELS: Record<string, string> = {
  google: "Google",
  kakao: "카카오",
  github: "GitHub",
  naver: "네이버",
};

// 상단 알림 문구
const NOTICE_MESSAGES = {
  name: "이름이 변경되었습니다.",
  pw: "비밀번호가 변경되었습니다.",
};

// 이름 입력 오류 문구
const NAME_ERRORS: Record<string, string> = {
  empty: "이름을 입력해 주세요.",
  exists: "이미 사용중인 이름입니다.",
};

const IMG_TIPS_CREDENTIALS = [
  "500px보다 큰 이미지는 축소되어 업로드됩니다.",
  "업로드된 이미지는 다음 로그인부터 적용됩니다.",
];
const IMG_TIPS_SOCIAL = [
  "SNS 계정의 프로필 이미지가 표시됩니다.",
  "사생활 보호 중일 시, 랜덤 이미지가 표시됩니다.",
];
const PRIVACY_TIPS = [
  "프로필 이미지와 이름을 숨깁니다.",
  "변경 시, 다음 로그인부터 적용됩니다.",
];
const PW_TIPS = [
  "영문, 숫자, 특수문자 포함 8~20자를 조합해 만들어 주세요.",
  "비밀번호 변경 완료 시, 비밀번호는 즉시 변경됩니다.",
];
const WITHDRAW_TIPS = [
  "탈퇴 시 계정의 모든 정보는 삭제됩니다.",
  "재가입 시에도 삭제된 정보는 복구되지 않습니다.",
];

const AD_SIDE = {
  style: "display: inline-block; width: 160px; height: 600px;",
  client: "ca-pub-7819549426971576",
  slot: "3299140583",
};

/**
 * =====================================================================
 *  유틸 선언부
 * =====================================================================
 */
/**
 * jpeg/png 이미지가 기준 크기를 넘으면 리사이징
 */
const resizeImage = async (file: File, maxSize: number): Promise<File> => {
  if (file.type !== "image/jpeg" && file.type !== "image/png") return file;

  const bitmap = await createImageBitmap(file);
  const { width, height } = bitmap;
  bitmap.close();

  if (width <= maxSize && height <= maxSize) return file;

  return imageCompression(file, { maxWidthOrHeight: maxSize });
};

interface IProps {
  user: IUser;
}

export default function UserInfoPage({ user }: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const isCredentials = user.auth === "credentials";

  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  const imgMenuRef = useRef<HTMLDivElement>(null);

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [userName, setUserName] = useState(user.user_name);
  const [nameChk, setNameChk] = useState("");
  const [profileImg, setProfileImg] = useState(user.profile_img);
  const [isImgError, setIsImgError] = useState(false);
  const [isImgMenuOpen, setIsImgMenuOpen] = useState(false);
  const [isProtected, setIsProtected] = useState(user.protected);
  const [showPrivacyResult, setShowPrivacyResult] = useState(false);
  const [notice, setNotice] = useState<"" | "name" | "pw">("");
  const [pwModalDisplay, setPwModalDisplay] = useState(false);
  const [deleteModalDisplay, setDeleteModalDisplay] = useState(false);
  const [isNamePending, startNameTransition] = useTransition();
  const [isImgPending, startImgTransition] = useTransition();
  const [isPrivacyPending, startPrivacyTransition] = useTransition();

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 사생활 보호 여부 변경
   */
  const handlePrivacyChange = (checked: boolean): void => {
    setIsProtected(checked);
    setShowPrivacyResult(true);

    startPrivacyTransition(async () => {
      try {
        await updateUserPrivacy({
          user_no: user.user_no,
          img: checked ? user.public_img : user.profile_img,
          privacy: checked,
        });
      } catch {
        setIsProtected(!checked);
        setShowPrivacyResult(false);
      }
    });
  };

  /**
   * 이름 변경
   */
  const handleNameSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();

    if (isNamePending) return;

    const input = e.currentTarget.elements.namedItem(
      "name",
    ) as HTMLInputElement | null;
    const name = input?.value.trim() ?? "";

    if (name === "") {
      setNameChk("empty");
      return;
    }

    if (name === userName) {
      setNameChk("exists");
      return;
    }

    startNameTransition(async () => {
      try {
        const res = await updateUserName({ user_no: user.user_no, name });

        if (res.ok) {
          setUserName(name);
          setNotice("name");
        }
      } catch {}
    });
  };

  /**
   * 프로필 이미지 업로드 후 변경된 이미지 URL 반환
   */
  const uploadProfileImg = async (file: File): Promise<string> => {
    const resized = await resizeImage(file, PROFILE_IMG_MAX_SIZE);
    const fileType = file.name.split(".").pop() as string;

    // 업로드 URL 발급
    const urlRes = await uploadUserProfileImg({
      file_name: `fonts-archive-user-${user.user_no}-profile-img.${fileType}`,
      file_type: resized.type,
    });

    if (!urlRes.ok || !urlRes.url) throw new Error("업로드 URL 발급 실패");

    // 실제 업로드
    const putRes = await fetch(urlRes.url, {
      method: "PUT",
      headers: { "Content-Type": resized.type },
      body: resized,
    });

    if (!putRes.ok) {
      throw new Error("이미지 업로드 실패");
    }

    // 프로필 이미지 정보 갱신
    const updateRes = await updateUserProfileImg({
      user_no: user.user_no,
      img_type: fileType,
    });

    if (!updateRes.ok || !updateRes.url) {
      throw new Error("이미지 정보 갱신 실패");
    }

    return updateRes.url;
  };

  /**
   * 프로필 이미지 변경
   */
  const handleImgChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const file = e.target.files?.[0];

    // 같은 파일을 다시 선택할 수 있도록 input 리셋
    e.target.value = "";
    setIsImgMenuOpen(false);

    if (!file) return;

    startImgTransition(async () => {
      try {
        setProfileImg(await uploadProfileImg(file));
        setIsImgError(false);
      } catch (error) {
        console.error("프로필 이미지 변경에 실패했습니다.", error);
        setIsImgError(true);
      }
    });
  };

  /**
   * 프로필 이미지 삭제
   * @returns {void}
   */
  const handleImgDelete = (): void => {
    setIsImgMenuOpen(false);

    startImgTransition(async () => {
      try {
        const res = await deleteUserProfileImg({ user_no: user.user_no });

        if (res.ok && res.img) {
          setProfileImg(res.img);
          setIsImgError(false);
        } else {
          setIsImgError(true);
        }
      } catch {
        setIsImgError(true);
      }
    });
  };

  /**
   * 프로필 이미지 메뉴 영역 외 클릭 (항상 최신 상태 참조)
   */
  const onClickOutside = useEffectEvent((e: MouseEvent): void => {
    if (imgMenuRef.current && !imgMenuRef.current.contains(e.target as Node)) {
      setIsImgMenuOpen(false);
    }
  });

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  useEffect(() => {
    if (!isImgMenuOpen) return;

    document.addEventListener("mouseup", onClickOutside);
    return () => document.removeEventListener("mouseup", onClickOutside);
  }, [isImgMenuOpen]);

  return (
    <>
      <div className="w-full flex flex-col justify-center items-center text-theme-2 dark:text-theme-w">
        {/* Google AdSense */}
        <div className="hidden lg:flex fixed left-8 top-40">
          <AdSense pc={AD_SIDE} mobile={AD_SIDE} marginLeft={2} />
        </div>

        {/* Google AdSense */}
        <div className="hidden lg:flex fixed right-8 top-40">
          <AdSense pc={AD_SIDE} mobile={AD_SIDE} marginRight={2} />
        </div>
        <div className="w-90 flex flex-col justify-center items-start my-16 lg:my-24 mt-8 lg:mt-16">
          <h2 className="text-2xl font-bold mb-6">프로필 정보</h2>
          <div className="w-full flex items-end gap-3 mb-3">
            <div className="text-sm text-theme-5 dark:text-theme-d-c">
              {isCredentials
                ? `${dateUtil.setDate(user.updated_at, "YYYY.MM.DD HH:mm")}에 마지막으로 수정됨`
                : `${dateUtil.setDate(user.created_at, "YYYY.MM.DD HH:mm")}에 생성됨`}
            </div>
          </div>
          {notice !== "" && (
            <div className="w-full h-10 px-2.5 mb-3 flex justify-between items-center rounded-lg border-2 border-theme-h-1 dark:border-theme-f-8 text-xs bg-theme-h-1/20 dark:bg-theme-f-8/20">
              <div className="flex items-center">
                <i className="text-sm text-theme-h-1 dark:text-theme-f-8 fa-regular fa-bell"></i>
                <div className="ml-2">{NOTICE_MESSAGES[notice]}</div>
              </div>
              <button
                type="button"
                onClick={() => setNotice("")}
                aria-label="알림 닫기"
                className="flex justify-center items-center cursor-pointer"
              >
                <i className="text-sm fa-solid fa-xmark"></i>
              </button>
            </div>
          )}
          <div className="w-full p-5 rounded-lg bg-theme-e dark:bg-theme-d-3 drop-shadow-default dark:drop-shadow-dark">
            {!isCredentials && (
              <div className="text-xs lg:text-sm h-8 lg:h-10 px-3 mb-4 flex items-center rounded-lg border-2 border-theme-h-1 dark:border-theme-f-8 bg-theme-h-1/20 dark:bg-theme-f-8/20">
                <div className="mr-0.5 font-bold">
                  [{AUTH_LABELS[user.auth] ?? ""}]
                </div>
                에서 연동 중
              </div>
            )}

            {/* 프로필 이미지 */}
            <div className="flex items-center">
              <div ref={imgMenuRef} className="relative">
                <button
                  type="button"
                  aria-expanded={isImgMenuOpen}
                  onClick={() => {
                    if (isCredentials) setIsImgMenuOpen((prev) => !prev);
                  }}
                  className="w-14 h-14 block relative cursor-pointer overflow-hidden"
                >
                  {!isImgPending ? (
                    <Image
                      src={
                        !isCredentials && isProtected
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
                  {isCredentials && (
                    <div className="w-5 h-4.5 flex justify-center items-center absolute z-10 left-0.5 bottom-0.5 rounded-md bg-theme-h-1 dark:bg-theme-f-8 text-theme-w dark:text-theme-d-2">
                      <i className="text-[0.625rem] fa-solid fa-pen"></i>
                    </div>
                  )}
                </button>
                {isCredentials && (
                  <div
                    className={`${
                      isImgMenuOpen ? "block" : "hidden"
                    } w-max absolute left-7.5 -bottom-2.5 -translate-x-1/2 translate-y-full rounded-lg after:content-[""] after:w-2 after:h-2 after:absolute after:left-1/4 after:-top-1 after:-translate-x-1/2 after:rotate-45 drop-shadow-default dark:drop-shadow-dark bg-theme-d dark:bg-theme-d-4 dark:text-theme-w after:bg-theme-d after:dark:bg-theme-d-4`}
                  >
                    <div className="flex">
                      <input
                        onChange={handleImgChange}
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
                      type="button"
                      onClick={handleImgDelete}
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
                  {(isCredentials ? IMG_TIPS_CREDENTIALS : IMG_TIPS_SOCIAL).map(
                    (tip) => (
                      <h3
                        key={tip}
                        className="flex mb-0.5 last:mb-0 leading-normal"
                      >
                        <div className="w-0.5 h-0.5 mr-1 mt-2 shrink-0 rounded-full bg-theme-5 dark:bg-theme-d-c"></div>
                        {tip}
                      </h3>
                    ),
                  )}
                </div>
              </div>
            </div>
            {isImgError && (
              <span className="block text-xs text-theme-h-r mt-3">
                이미지 업로드에 실패했습니다. 잠시 후 다시 시도해 주세요.
              </span>
            )}

            {/* 사생활 보호 */}
            {!isCredentials && (
              <>
                <h2 className="mt-8 font-medium">사생활 보호</h2>
                <div className="mt-1.5 text-xs text-theme-5 dark:text-theme-d-c">
                  {PRIVACY_TIPS.map((tip) => (
                    <div key={tip} className="flex items-start leading-normal">
                      <div className="w-0.5 h-0.5 mr-1 mt-2 shrink-0 rounded-full bg-theme-5 dark:bg-theme-d-c"></div>
                      {tip}
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex gap-4 items-center">
                  <div className="w-max h-12 rounded-lg px-6 flex items-center text-sm bg-theme-d dark:bg-theme-d-4">
                    <div className="mr-3">미보호</div>
                    <Switch
                      checked={isProtected}
                      onChange={(_, checked) => handlePrivacyChange(checked)}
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
                  {isPrivacyPending ? (
                    <span className="loader w-4 h-4 border-2 border-theme-b dark:border-theme-d-6 border-b-theme-h-1 dark:border-b-theme-f-8"></span>
                  ) : (
                    <AnimatePresence>
                      {showPrivacyResult && (
                        <Motion
                          type="fadeIn"
                          duration={1}
                          className="text-xs text-theme-h-1 dark:text-theme-f-8"
                        >
                          <i className="mr-1.5 fa-solid fa-check"></i>
                          업데이트 성공
                        </Motion>
                      )}
                    </AnimatePresence>
                  )}
                </div>
              </>
            )}
            <div className="w-full h-px bg-theme-b dark:bg-theme-d-6 my-6"></div>

            {/* 이름 */}
            <label htmlFor="name" className="block font-medium ml-px">
              이름
            </label>
            {isCredentials ? (
              <form
                onSubmit={handleNameSubmit}
                className="w-full flex justify-between items-center mt-2"
              >
                <input
                  onChange={() => setNameChk("")}
                  id="name"
                  name="name"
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
                      type="submit"
                      disabled={isNamePending}
                      className="w-full h-full flex justify-center items-center text-sm"
                    >
                      {isNamePending ? (
                        <span className="loader border-2 border-theme-h-e dark:border-theme-d-6 border-b-theme-h-1 dark:border-b-theme-f-8 w-4 h-4"></span>
                      ) : (
                        "변경하기"
                      )}
                    </button>
                  </Button>
                </div>
              </form>
            ) : (
              <div className="w-full text-sm mt-2 px-3.5 py-3 rounded-lg border-2 placeholder-theme-5 dark:placeholder-theme-d-c border-theme-d dark:border-theme-d-4 bg-theme-d dark:bg-theme-d-4 cursor-default">
                {user.user_name}
              </div>
            )}
            {nameChk !== "" && (
              <span className="block text-xs text-theme-h-r mt-2 ml-4">
                {NAME_ERRORS[nameChk]}
              </span>
            )}

            {/* 아이디 */}
            <div className="block font-medium mt-8 ml-px">아이디</div>
            <div className="w-full mt-2 px-3.5 py-3 rounded-lg border-2 border-transparent text-theme-2 dark:text-theme-w bg-theme-d dark:bg-theme-d-4 cursor-default">
              {user.user_id}
            </div>

            {/* 비밀번호 변경 */}
            {isCredentials && (
              <>
                <div className="w-full h-px bg-theme-b dark:bg-theme-d-6 my-6"></div>
                <h2 className="font-medium text-theme-2 dark:text-theme-w mb-2">
                  비밀번호 변경
                </h2>
                {PW_TIPS.map((tip, i) => (
                  <div
                    key={tip}
                    className={`${
                      i === PW_TIPS.length - 1 ? "mb-3" : "mb-1.5"
                    } w-full flex justify-start items-start text-xs text-theme-5 dark:text-theme-d-c`}
                  >
                    <i className="text-xs mr-2 text-theme-h-1 dark:text-theme-f-8 fa-regular fa-bell"></i>
                    <div>{tip}</div>
                  </div>
                ))}
                <div className="w-full flex justify-between items-center mt-2">
                  {/* 비밀번호 값은 화면에 내려보내지 않고 마스킹 문자만 표시 */}
                  <input
                    type="password"
                    id="pw"
                    tabIndex={2}
                    value="********"
                    readOnly
                    disabled
                    className="text-theme-2 dark:text-theme-w w-[calc(100%-84px)] text-sm px-3.5 py-3 rounded-lg border-2 border-transparent bg-theme-d dark:bg-theme-d-4"
                  />
                  <div className="w-19">
                    <Button>
                      <button
                        type="button"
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

            {/* 회원 탈퇴 */}
            <div className="w-full h-px bg-theme-b dark:bg-theme-d-6 my-6"></div>
            <h2 className="font-medium text-theme-2 dark:text-theme-w mb-2">
              회원 탈퇴
            </h2>
            {WITHDRAW_TIPS.map((tip, i) => (
              <div
                key={tip}
                className={`${
                  i === WITHDRAW_TIPS.length - 1 ? "mb-3" : "mb-1.5"
                } w-full flex justify-start items-start text-xs text-theme-5 dark:text-theme-d-c`}
              >
                <i className="text-xs mr-2 text-theme-h-r fa-regular fa-bell"></i>
                <div>{tip}</div>
              </div>
            ))}
            <Button color="red">
              <button
                type="button"
                onClick={() => setDeleteModalDisplay(true)}
                className="w-full h-full flex justify-center items-center"
              >
                회원 탈퇴하기
              </button>
            </Button>
          </div>
        </div>
      </div>

      {/* 비밀번호 변경 모달창 */}
      <ChangePwModal
        display={pwModalDisplay}
        setDisplay={setPwModalDisplay}
        success={() => setNotice("pw")}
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
