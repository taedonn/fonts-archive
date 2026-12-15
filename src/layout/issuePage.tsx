"use client";

import { issueCreateIssue, issueUploadImg } from "@/functions/fnApiIssue";
import {
  EMAIL_PATTERN,
  ISSUE_PAGE_AD_MOBILE,
  ISSUE_PAGE_AD_PC,
  ISSUE_TYPE_FILTERS,
} from "@/libs/constants";
import Button from "@/modules/button";
import TextArea from "@/modules/textArea";
import TextInput from "@/modules/textInput";
import commUtil from "@/utils/commUtil";
import imageCompression from "browser-image-compression";
import Image from "next/image";
import React, { useRef, useState, useTransition } from "react";
import AdSense from "../modules/adSense";
import SelectBox from "../modules/selectBox";

/**
 * =====================================================================
 *  인터페이스 선언부
 * =====================================================================
 */
interface IPreviewImage {
  id: number;
  src: string;
  file: File;
}

/**
 * =====================================================================
 *  상수 선언부
 * =====================================================================
 */
// 첨부 가능한 최대 이미지 수
const MAX_IMAGES = 5;

export default function IssuePage() {
  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  const nextImageId = useRef(0);

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [option, setOption] = useState("font");
  const [fields, setFields] = useState<Record<string, string>>({
    title: "",
    email: "",
    content: "",
  });
  const [alerts, setAlerts] = useState<Record<string, string>>({
    title: "",
    email: "",
    content: "",
  });
  const [imgs, setImgs] = useState<IPreviewImage[]>([]);
  const [imgAlert, setImgAlert] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isIssued, setIsIssued] = useState<"" | "success" | "fail">("");
  const [progress, setProgress] = useState(0);
  // 폼 초기화용 (key 가 바뀌면 입력 컴포넌트가 새로 마운트되어 값이 비워짐)
  const [formKey, setFormKey] = useState(0);
  const [isPending, startTransition] = useTransition();

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 입력값 변경 (값 저장 + 경고 문구 제거)
   * @param {FieldName} field
   * @returns {(e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void}
   */
  const handleFieldChange =
    (field: string) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
      const value = e.target.value;

      setFields((prev) => ({ ...prev, [field]: value }));
      setAlerts((prev) => ({ ...prev, [field]: "" }));
    };

  /**
   * 업로드 실패 시 처리
   */
  const uploadOnFail = (): void => {
    setIsIssued("fail");
    setProgress(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /**
   * 업로드 성공 시 처리 (폼 초기화)
   */
  const uploadOnSuccess = (): void => {
    setIsIssued("success");
    setFields({ title: "", email: "", content: "" });
    setImgs([]);
    setFormKey((prev) => prev + 1);
    setProgress(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /**
   * 입력값 유효성 검사
   */
  const validate = (): boolean => {
    const { title, email, content } = fields;

    if (title.trim() === "") {
      setAlerts((prev) => ({ ...prev, title: "empty" }));
      commUtil.scrollToField("title");
      return false;
    }

    if (email.trim() === "") {
      setAlerts((prev) => ({ ...prev, email: "empty" }));
      commUtil.scrollToField("email");
      return false;
    }

    if (!EMAIL_PATTERN.test(email)) {
      setAlerts((prev) => ({ ...prev, email: "invalid" }));
      commUtil.scrollToField("email");
      return false;
    }

    if (content.trim() === "") {
      setAlerts((prev) => ({ ...prev, content: "empty" }));
      commUtil.scrollToField("content");
      return false;
    }

    return true;
  };

  /**
   * 이미지 업로드 후 문의사항 생성
   */
  const handleSubmit = (): void => {
    if (isPending || !validate()) return;

    startTransition(async () => {
      try {
        const date = Date.now();
        const urls: string[] = [];
        const totalSize = imgs.reduce((sum, img) => sum + img.file.size, 0);
        let uploadedSize = 0;

        // 이미지 업로드
        for (let i = 0; i < imgs.length; i++) {
          const { file } = imgs[i];
          const fileName = `issue-${date}-${i + 1}.${file.name.split(".").pop()}`;

          const res = await issueUploadImg({
            file_name: fileName,
            file_type: file.type,
          });

          const putImg = await fetch(res.url, {
            method: "PUT",
            headers: { "Content-Type": file.type },
            body: file,
          });

          if (!putImg.ok) throw new Error(`이미지 ${i + 1} 업로드 실패`);

          urls.push(
            `https://fonts-archive-issue.s3.ap-northeast-2.amazonaws.com/${fileName}`,
          );
          uploadedSize += file.size;
          setProgress((uploadedSize / totalSize) * 90);
        }

        // 문의사항 생성
        const res = await issueCreateIssue({
          title: fields.title,
          email: fields.email,
          content: fields.content,
          type: option,
          img_length: imgs.length,
          img_1: urls[0] ?? "null",
          img_2: urls[1] ?? "null",
          img_3: urls[2] ?? "null",
          img_4: urls[3] ?? "null",
          img_5: urls[4] ?? "null",
          issue_closed_type: "Open",
        });

        if (res.ok) uploadOnSuccess();
        else uploadOnFail();
      } catch (error) {
        console.error("문의 전송 중 오류가 발생했습니다.", error);
        uploadOnFail();
      }
    });
  };

  /**
   * jpeg / png 이미지가 기준 크기를 넘으면 리사이징
   */
  const resizeImage = async (file: File): Promise<File> => {
    // 이미지 리사이징 기준 (px)
    const MAX_IMAGE_SIZE = 1000;

    if (file.type !== "image/jpeg" && file.type !== "image/png") return file;

    const bitmap = await createImageBitmap(file);
    const { width, height } = bitmap;
    bitmap.close();

    if (width <= MAX_IMAGE_SIZE && height <= MAX_IMAGE_SIZE) return file;

    return imageCompression(file, { maxWidthOrHeight: MAX_IMAGE_SIZE });
  };

  /**
   * 파일을 Data URL 로 변환 (미리보기용)
   */
  const readAsDataURL = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  };

  /**
   * 이미지 추가 (리사이징 후 미리보기)
   */
  const addImages = async (files: File[]): Promise<void> => {
    const images = files.filter((file) => file.type.startsWith("image/"));

    if (images.length === 0) return;

    if (imgs.length + images.length > MAX_IMAGES) {
      setImgAlert(true);
      return;
    }

    try {
      const previews = await Promise.all(
        images.map(async (file) => {
          const resized = await resizeImage(file);

          return {
            id: nextImageId.current++,
            src: await readAsDataURL(resized),
            file: resized,
          };
        }),
      );

      setImgs((prev) => [...prev, ...previews]);
    } catch (error) {
      console.error("이미지 처리에 실패했습니다.", error);
      uploadOnFail();
    }
  };

  /**
   * 드래그 상태 변경
   */
  const handleDrag = (
    e: React.DragEvent<HTMLDivElement>,
    active: boolean,
  ): void => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(active);
  };

  /**
   * 드롭으로 파일 추가
   */
  const handleDrop = (e: React.DragEvent<HTMLDivElement>): void => {
    handleDrag(e, false);
    void addImages(Array.from(e.dataTransfer.files));
  };

  return (
    <>
      {/* Progress Bar */}
      <div
        style={{ width: `${progress}%` }}
        className="h-[0.188rem] bg-theme-h-1 dark:bg-theme-f-8 fixed z-30 left-0 top-0 duration-300 ease-out"
      ></div>

      {/* 메인 */}
      <div className="w-full px-4 flex flex-col justify-center items-center text-theme-2 dark:text-theme-w">
        <div className="max-w-182 w-full flex flex-col justify-center my-16 lg:my-24 mt-8 lg:mt-16">
          <h2 className="text-2xl mb-6 font-bold">문의하기</h2>
          <h3 className="tlg:text-sm mb-3">
            제보 사항(버그, 새 폰트)이나 문의 사항 있으시면 연락 부탁드립니다.
          </h3>

          {/* Google AdSense */}
          <div className="w-full flex">
            <AdSense
              pc={ISSUE_PAGE_AD_PC}
              mobile={ISSUE_PAGE_AD_MOBILE}
              marginBottom={1}
            />
          </div>

          {/* 전송 결과 */}
          <div id="is-issued" className="w-full">
            {isIssued !== "" && (
              <div
                className={`${
                  isIssued === "success"
                    ? "border-theme-h-1 dark:border-theme-f-8 bg-theme-h-1/20 dark:bg-theme-f-8/20"
                    : "border-theme-h-r bg-theme-h-r/20"
                } w-full h-10 px-2.5 mb-3 flex justify-between items-center rounded-lg border-2 text-xs`}
              >
                <div className="flex items-center">
                  <i
                    className={`${
                      isIssued === "success"
                        ? "text-theme-h-1 dark:text-theme-f-8"
                        : "text-theme-h-r"
                    } text-sm fa-regular fa-bell`}
                  ></i>
                  <div className="ml-2">
                    {isIssued === "success"
                      ? "문의해주셔서 감사합니다. 빠른 시일내에 답변 드리겠습니다."
                      : "문의를 전송하는데 실패했습니다. 잠시 후 다시 시도해 주세요."}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsIssued("")}
                  aria-label="알림 닫기"
                  className="flex justify-center items-center cursor-pointer"
                >
                  <i className="text-sm fa-solid fa-xmark"></i>
                </button>
              </div>
            )}
          </div>

          <div className="w-full p-5 rounded-lg bg-theme-e dark:bg-theme-d-3 drop-shadow-default dark:drop-shadow-dark">
            <div className="flex flex-col">
              <SelectBox
                title="문의 유형"
                icon="bi-send"
                value="issue"
                select={option}
                options={ISSUE_TYPE_FILTERS}
                optionChange={(e) => setOption(e.target.value)}
              />
              <TextInput
                key={`title-${formKey}`}
                onchange={handleFieldChange("title")}
                state={alerts.title}
                stateMsg={[
                  { state: "", msg: "" },
                  { state: "empty", msg: "제목을 입력해 주세요." },
                ]}
                id="title"
                tabindex={1}
                placeholder="제목을 입력해 주세요."
                label="제목"
                marginTop={2}
              />
              <TextInput
                key={`email-${formKey}`}
                onchange={handleFieldChange("email")}
                state={alerts.email}
                stateMsg={[
                  { state: "", msg: "" },
                  { state: "empty", msg: "이메일을 입력해 주세요." },
                  {
                    state: "invalid",
                    msg: "올바른 형식의 이메일이 아닙니다.",
                  },
                ]}
                id="email"
                tabindex={2}
                placeholder="빠른 시일내에 답변 드릴게요."
                label="이메일"
                marginTop={2}
              />
              <TextArea
                key={`content-${formKey}`}
                onchange={handleFieldChange("content")}
                state={alerts.content}
                stateMsg={[
                  { state: "", msg: "" },
                  { state: "empty", msg: "내용을 입력해 주세요." },
                ]}
                id="content"
                tabindex={3}
                placeholder="내용은 최대한 자세하게 적어주세요."
                label="내용"
                marginTop={2}
              />
              <div
                className={`${
                  isDragging
                    ? "border-theme-h-1 dark:border-theme-f-8 bg-theme-h-1/20 dark:bg-theme-f-8/20 duration-100"
                    : "border-theme-b dark:border-theme-d-6 bg-transparent dark:bg-transparent duration-0"
                } w-full mt-4 p-6 rounded-lg flex flex-col justify-center items-center gap-x-2.5 border`}
                onDragEnter={(e) => handleDrag(e, true)}
                onDragOver={(e) => handleDrag(e, true)}
                onDragLeave={(e) => handleDrag(e, false)}
                onDrop={handleDrop}
              >
                <i className="text-3xl text-theme-5 dark:text-theme-d-c bi bi-image"></i>
                <label
                  htmlFor="file"
                  className="mt-2 text-sm text-theme-h-1 dark:text-theme-f-8 font-medium hover:underline cursor-pointer"
                >
                  파일 첨부
                </label>
                <input
                  onChange={(e) => {
                    // FileList 는 value 를 비우면 함께 비워지므로 먼저 복사
                    const files = Array.from(e.target.files ?? []);
                    // 같은 파일을 다시 선택할 수 있도록 초기화
                    e.target.value = "";
                    void addImages(files);
                  }}
                  accept="image/*"
                  id="file"
                  type="file"
                  multiple
                  className="hidden"
                />
                <div className="mt-1.5 text-sm text-theme-5 dark:text-theme-d-c">
                  또는 첨부 파일 드래그
                </div>
                {imgs.length > 0 && (
                  <div className="w-full mt-5 p-3 border border-theme-b dark:border-theme-d-6 rounded-lg flex flex-wrap justify-center gap-2">
                    {imgs.map((img) => (
                      <div className="w-max relative" key={img.id}>
                        <div className="w-24 h-28 relative">
                          <Image
                            src={img.src}
                            alt="Preview image"
                            fill
                            sizes="100%"
                            referrerPolicy="no-referrer"
                            className="object-cover rounded-lg"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setImgs((prev) =>
                              prev.filter((item) => item.id !== img.id),
                            )
                          }
                          aria-label="이미지 삭제"
                          className="w-5 h-5 rounded-full absolute right-1.5 top-1.5 flex justify-center items-center bg-theme-h-1 dark:bg-theme-f-8 hover:bg-theme-h-0 hover:dark:bg-theme-f-9"
                        >
                          <i className="text-sm text-theme-w dark:text-theme-d-2 fa-solid fa-xmark"></i>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {imgAlert && (
                <div className="w-full h-10 px-2.5 mt-3 flex justify-between items-center rounded-lg border-2 border-theme-h-r text-xs text-theme-2 dark:text-theme-w bg-theme-h-r/20">
                  <div className="flex flex-row justify-start items-center">
                    <i className="text-sm text-theme-h-r fa-regular fa-bell"></i>
                    <div className="ml-2">
                      파일은 최대 {MAX_IMAGES}개까지만 올릴 수 있습니다.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setImgAlert(false)}
                    aria-label="알림 닫기"
                    className="flex justify-center items-center cursor-pointer"
                  >
                    <i className="text-sm text-theme-2 dark:text-theme-w fa-solid fa-xmark"></i>
                  </button>
                </div>
              )}
              <div className="w-full flex justify-start items-center mt-3 text-xs text-theme-5 dark:text-theme-d-c">
                <i className="text-xs mr-2 text-theme-h-1 dark:text-theme-f-8 fa-regular fa-bell"></i>
                <div>파일은 최대 다섯개까지만 올릴 수 있습니다.</div>
              </div>
              <div className="w-full flex justify-start items-center mt-1 text-xs text-theme-5 dark:text-theme-d-c">
                <i className="text-xs mr-2 text-theme-h-1 dark:text-theme-f-8 fa-regular fa-bell"></i>
                <div>이미지 파일만 첨부 가능합니다.</div>
              </div>
            </div>
            <Button marginTop={1.25}>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isPending}
                className="w-full h-full"
              >
                {isPending ? (
                  <span className="loader border-2 border-theme-h-e dark:border-theme-d-6 border-b-theme-h-1 dark:border-b-theme-f-8 w-4 h-4"></span>
                ) : (
                  "제출하기"
                )}
              </button>
            </Button>
          </div>

          {/* Google AdSense */}
          <div className="w-full flex">
            <AdSense
              pc={ISSUE_PAGE_AD_PC}
              mobile={ISSUE_PAGE_AD_MOBILE}
              marginTop={1.5}
            />
          </div>
        </div>
      </div>
    </>
  );
}
