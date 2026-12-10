"use client";

import Button from "@/modules/button";
import TextArea from "@/modules/textArea";
import TextInput from "@/modules/textInput";
import imageCompression from "browser-image-compression";
import Image from "next/image";
import React, { useState } from "react";
import { issueCreateIssue, issueUploadImg } from "../functions/fnApiIssue";
import AdSense from "../modules/adSense";
import SelectBox from "../modules/selectBox";

export default function IssuePage() {
  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [titleAlert, setTitleAlert] = useState<string>("");
  const [emailAlert, setEmailAlert] = useState<string>("");
  const [contentAlert, setContentAlert] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isIssued, setIsIssued] = useState<string>("");
  const [imgs, setImgs] = useState<any>([]);
  const [imgNo, setImgNo] = useState<number>(0);
  const [imgAlert, setImgAlert] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [option, setOption] = useState<string>("font");

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 제목 변경 이벤트 핸들러
   * @returns {void}
   */
  const handleTitleChange = (): void => {
    setTitleAlert("");
  };

  /**
   * 이메일 변경 이벤트 핸들러
   * @returns {void}
   */
  const handleEmailChange = (): void => {
    setEmailAlert("");
  };

  /**
   * 내용 변경 이벤트 핸들러
   * @returns {void}
   */
  const handleContentChange = (): void => {
    setContentAlert("");
  };

  /**
   * 옵션 변경 이벤트 핸들러
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const handleOptionChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setOption(e.target.value);
    console.log(option);
  };

  /**
   * 폼 써밋 이벤트 핸들러
   * @returns {Promise<void>}
   */
  const handleSubmit = async (): Promise<void> => {
    // 변수
    const title = document.getElementById("title") as HTMLInputElement;
    const email = document.getElementById("email") as HTMLInputElement;
    const content = document.getElementById("content") as HTMLTextAreaElement;

    // 이메일 유효성 검사
    const emailPattern = /^[A-Za-z0-9_.-]+@[A-Za-z0-9-]+\.[A-Za-z0-9-]+/;

    if (title.value === "") {
      setTitleAlert("empty");
      window.scrollTo({ top: title.offsetTop, behavior: "smooth" });
    } else if (email.value === "") {
      setEmailAlert("empty");
      window.scrollTo({ top: email.offsetTop, behavior: "smooth" });
    } else if (email.value !== "" && !emailPattern.test(email.value)) {
      setEmailAlert("invalid");
      window.scrollTo({ top: email.offsetTop, behavior: "smooth" });
    } else if (content.value === "") {
      setContentAlert("empty");
      window.scrollTo({ top: content.offsetTop, behavior: "smooth" });
    } else {
      setIsLoading(true);

      try {
        const date = new Date().getTime();

        // 이미지가 있으면 이미지 업로드 후 저장
        if (imgs.length > 0) {
          let promises = [];
          let percentage = 0;
          let totalSize = 0;
          for (let i = 0; i < imgs.length; i++) {
            totalSize += Number(imgs[i].file.size);
          }

          // 이미지 업로드
          for (let i = 0; i < imgs.length; i++) {
            const res = await issueUploadImg({
              file_name:
                `issue-${date}-${i + 1}.` + imgs[i].file.name.split(".").pop(),
              file_type: imgs[i].file.type,
            });

            const putImgOptions = {
              method: "PUT",
              headers: { "Content-Type": imgs[i].file.type },
              body: imgs[i].file,
            };
            const putImg = await fetch(res.url, putImgOptions);

            if (putImg.status === 200) {
              percentage =
                percentage +
                Number((Math.round(imgs[i].file.size) / totalSize) * 90);
              setProgress(percentage);
            } else {
              return;
            }

            promises.push(putImg);
          }

          // 문의사항 생성
          try {
            await Promise.all(promises);

            const res = await issueCreateIssue({
              title: title.value,
              email: email.value,
              content: content.value,
              type: option,
              img_length: imgs.length,
              img_1:
                imgs[0] !== undefined
                  ? `https://fonts-archive-issue.s3.ap-northeast-2.amazonaws.com/issue-${date}-1.` +
                    imgs[0].file.name.split(".").pop()
                  : "null",
              img_2:
                imgs[1] !== undefined
                  ? `https://fonts-archive-issue.s3.ap-northeast-2.amazonaws.com/issue-${date}-2.` +
                    imgs[1].file.name.split(".").pop()
                  : "null",
              img_3:
                imgs[2] !== undefined
                  ? `https://fonts-archive-issue.s3.ap-northeast-2.amazonaws.com/issue-${date}-3.` +
                    imgs[2].file.name.split(".").pop()
                  : "null",
              img_4:
                imgs[3] !== undefined
                  ? `https://fonts-archive-issue.s3.ap-northeast-2.amazonaws.com/issue-${date}-4.` +
                    imgs[3].file.name.split(".").pop()
                  : "null",
              img_5:
                imgs[4] !== undefined
                  ? `https://fonts-archive-issue.s3.ap-northeast-2.amazonaws.com/issue-${date}-5.` +
                    imgs[4].file.name.split(".").pop()
                  : "null",
              issue_closed_type: "Open",
            });

            if (res.ok) {
              setProgress(100);
              uploadOnSuccess();
            } else uploadOnFail();
          } catch {
            uploadOnFail();
          }
        }
        // 이미지 없으면 바로 문의사항 생성
        else {
          try {
            const res = await issueCreateIssue({
              title: title.value,
              email: email.value,
              content: content.value,
              type: option,
              img_length: imgs.length,
              img_1: "null",
              img_2: "null",
              img_3: "null",
              img_4: "null",
              img_5: "null",
              issue_closed_type: "Open",
            });

            if (res.ok) uploadOnSuccess();
            else uploadOnFail();
          } catch {
            uploadOnFail();
          }
        }
      } finally {
        setIsLoading(false);
      }
    }
  };

  /**
   * 업로드 실패 시 실행할 함수
   * @returns {void}
   */
  const uploadOnFail = (): void => {
    // 초기화
    setIsIssued("fail");
    window.scrollTo({ top: 0, behavior: "smooth" });
    setProgress(0);
  };

  /**
   * 업로드 성공 시 실행할 함수
   * @returns {void}
   */
  const uploadOnSuccess = (): void => {
    // 초기화
    setIsIssued("success");
    resetForm();
    setProgress(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /**
   * 업로드 성공 시 폼 초기화
   * @returns {void}
   */
  const resetForm = (): void => {
    // 변수
    const title = document.getElementById("title") as HTMLInputElement;
    const email = document.getElementById("email") as HTMLInputElement;
    const content = document.getElementById("content") as HTMLTextAreaElement;
    const file = document.getElementById("file") as HTMLInputElement;

    // 초기화
    title.value = "";
    email.value = "";
    content.value = "";
    file.value = "";
    setImgs([]);
  };

  /**
   * 파일 업로드 시 실행할 함수
   * @param {FileList | null} files
   * @returns {void}
   */
  const uploadImg = async (files: FileList | null): Promise<void> => {
    if (files) {
      // 파일 5개 이상일 때 알럿 팝업
      if (files.length > 5 || imgs.length + files.length > 5) {
        setImgAlert(true);
      } else {
        for (let i = 0; i < files.length; i++) {
          // 이미지 리사이징 후 미리보기
          let file = files[i];
          let img = document.createElement("img");
          let objectURL = URL.createObjectURL(file);
          img.onload = async function () {
            // 파일이 jpeg나 png일 경우만 리사이징 함수 적용
            if (file.type === "image/jpeg" || file.type === "image/png") {
              // 파일의 넓이나 높이가 1000 초과일 때 리사이징
              if (img.width > 1000 || img.height > 1000) {
                // 리사이징 옵션
                const resizeOption = { maxWidthOrHeight: 1000 };

                // 리사이징 함수
                imageCompression(file, resizeOption)
                  .then(function (compressedFile) {
                    loadPreview(compressedFile, imgNo + imgs.length + i);
                  })
                  .catch(() => {
                    console.log(
                      `이미지 ${imgNo + imgs.length + i} 리사이징 실패`,
                    );
                    uploadOnFail();
                  });
              } else {
                loadPreview(file, imgNo + imgs.length + i);
              }
            } else {
              loadPreview(file, imgNo + imgs.length + i);
            }
            URL.revokeObjectURL(objectURL);
          };
          img.src = objectURL;
        }
        setImgNo(imgNo + imgs.length + files.length);
      }
    }
  };

  /**
   * 미리보기 실행
   * @param {File} file
   * @param {number} index
   * @returns {void}
   */
  const loadPreview = (file: File, index: number): void => {
    let reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      setImgs((prevList: any) => [
        ...prevList,
        { src: reader.result, index: index, file: file },
      ]);
    };
  };

  /**
   * 미리보기 삭제
   * @param {number} imgIndex
   * @param {number} index
   * @returns {void}
   */
  const deleteImg = (imgIndex: number, index: number): void => {
    setImgs(imgs.filter((img: any) => img.index !== imgIndex));
    removeFileFromFileList(index);
  };

  /**
   * 목록에서 파일 제거
   * @param {number} index
   * @returns {void}
   */
  const removeFileFromFileList = (index: number): void => {
    const dt = new DataTransfer();
    const input = document.getElementById("file") as HTMLInputElement;
    const { files } = input;

    if (files) {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (index !== i) dt.items.add(file);
      }
    }
    input.files = dt.files;
  };

  /**
   * 알럿 닫기
   * @returns {void}
   */
  const handleIssueClose = (): void => {
    setIsIssued("");
  };

  /**
   * 드래그 시작
   * @param {React.DragEvent<HTMLDivElement>} e
   * @returns {void}
   */
  const onDragEnter = (e: React.DragEvent<HTMLDivElement>): void => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  /**
   * 드래그 업로드 포인트 이탈
   * @param {React.DragEvent<HTMLDivElement>} e
   * @returns {void}
   */
  const onDragLeave = (e: React.DragEvent<HTMLDivElement>): void => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  /**
   * 드래그로 업로드 포인트 진입
   * @param {React.DragEvent<HTMLDivElement>} e
   * @returns {void}
   */
  const onDragOver = (e: React.DragEvent<HTMLDivElement>): void => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files) {
      setIsDragging(true);
    }
  };

  /**
   * 업로드 포인트에서 드래그 종료
   * @param {React.DragEvent<HTMLDivElement>} e
   * @returns {void}
   */
  const onDrop = (e: React.DragEvent<HTMLDivElement>): void => {
    e.preventDefault();
    e.stopPropagation();
    uploadImg(e.dataTransfer.files);
    setIsDragging(false);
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

          <div id="is-issued" className="w-full">
            {isIssued === "success" ? (
              <>
                <div className="w-full h-10 px-2.5 mb-3 flex justify-between items-center rounded-lg border-2 border-theme-h-1 dark:border-theme-f-8 text-xs bg-theme-h-1/20 dark:bg-theme-f-8/20">
                  <div className="flex items-center">
                    <i className="text-sm text-theme-h-1 dark:text-theme-f-8 fa-regular fa-bell"></i>
                    <div className="ml-2">
                      문의해주셔서 감사합니다. 빠른 시일내에 답변 드리겠습니다.
                    </div>
                  </div>
                  <div
                    onClick={handleIssueClose}
                    className="flex justify-center items-center cursor-pointer"
                  >
                    <i className="text-sm fa-solid fa-xmark"></i>
                  </div>
                </div>
              </>
            ) : isIssued === "fail" ? (
              <>
                <div className="w-full h-10 px-2.5 mb-3 flex justify-between items-center rounded-lg border-2 border-theme-h-r text-xs bg-theme-h-r/20">
                  <div className="flex items-center">
                    <i className="text-sm text-theme-h-r fa-regular fa-bell"></i>
                    <div className="ml-2">
                      문의를 전송하는데 실패했습니다. 잠시 후 다시 시도해
                      주세요.
                    </div>
                  </div>
                  <div
                    onClick={handleIssueClose}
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
            <div className="flex flex-col">
              <SelectBox
                title="문의 유형"
                icon="bi-send"
                value="issue"
                select={option}
                options={[
                  { value: "font", name: "폰트 관련 제보" },
                  { value: "bug", name: "버그 관련 제보" },
                  { value: "etc", name: "기타 문의 사항" },
                ]}
                optionChange={handleOptionChange}
              />
              <TextInput
                onchange={handleTitleChange}
                state={titleAlert}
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
                onchange={handleEmailChange}
                state={emailAlert}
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
                onchange={handleContentChange}
                state={contentAlert}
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
                onDragEnter={onDragEnter}
                onDragLeave={onDragLeave}
                onDragOver={onDragOver}
                onDrop={onDrop}
              >
                <i className="text-3xl text-theme-5 dark:text-theme-d-c bi bi-image"></i>
                <label
                  htmlFor="file"
                  className="mt-2 text-sm text-theme-h-1 dark:text-theme-f-8 font-medium hover:underline cursor-pointer"
                >
                  파일 첨부
                </label>
                <input
                  onChange={(e) => uploadImg(e.target.files)}
                  accept="image/*"
                  id="file"
                  type="file"
                  multiple
                  className="hidden"
                />
                <div className="mt-1.5 text-sm text-theme-5 dark:text-theme-d-c">
                  또는 첨부 파일 드래그
                </div>
                {imgs.length > 0 ? (
                  <div className="w-full mt-5 p-3 border border-theme-b dark:border-theme-d-6 rounded-lg flex flex-wrap justify-center gap-2">
                    {imgs.map((img: any, index: number) => {
                      return (
                        <div className="w-max relative" key={img.index}>
                          <div className="w-24 h-28 relative">
                            <Image
                              src={img.src}
                              alt="Preview image"
                              fill
                              sizes="100%"
                              priority
                              referrerPolicy="no-referrer"
                              className="object-cover rounded-lg"
                            />
                          </div>
                          <button
                            onClick={() => deleteImg(img.index, index)}
                            className="w-5 h-5 rounded-full absolute right-1.5 top-1.5 flex justify-center items-center bg-theme-h-1 dark:bg-theme-f-8 hover:bg-theme-h-0 hover:dark:bg-theme-f-9"
                          >
                            <i className="text-sm text-theme-w dark:text-theme-d-2 fa-solid fa-xmark"></i>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <></>
                )}
              </div>
              {imgAlert ? (
                <div className="w-full h-10 px-2.5 mt-3 flex justify-between items-center rounded-lg border-2 border-theme-h-r text-xs text-theme-2 dark:text-theme-w bg-theme-h-r/20">
                  <div className="flex flex-row justify-start items-center">
                    <i className="text-sm text-theme-h-r fa-regular fa-bell"></i>
                    <div className="ml-2">
                      파일은 최대 5개까지만 올릴 수 있습니다.
                    </div>
                  </div>
                  <div
                    onClick={() => setImgAlert(false)}
                    className="flex justify-center items-center cursor-pointer"
                  >
                    <i className="text-sm text-theme-2 dark:text-theme-w fa-solid fa-xmark"></i>
                  </div>
                </div>
              ) : (
                <></>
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
              <button onClick={handleSubmit} className="w-full h-full">
                {isLoading === true ? (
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
              marginTop={1.5}
            />
          </div>
        </div>
      </div>
    </>
  );
}
