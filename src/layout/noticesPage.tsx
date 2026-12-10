"use client";

import { onMouseDown, onMouseOut, onMouseUp } from "@/libs/common";
import AdSense from "@/modules/adSense";
import SearchInput from "@/modules/searchInput";
import dateUtil from "@/utils/dateUtil";
import { useState } from "react";
import { searchNotices } from "../functions/fnApiNotices";

interface IProps {
  notices: INotice[];
}

export default function NoticesPage(props: IProps) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const { notices } = props;

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  // 공지 - 목록
  const [noticesList, setNoticesList] = useState(notices);
  // 공지 - 전체
  const [all, setAll] = useState(notices);
  // 공지 - 서비스
  const [services, setServices] = useState(
    notices.filter((notice: INotice) => notice.notice_type === "service"),
  );
  // 공지 - 폰트
  const [fonts, setFonts] = useState(
    notices.filter((notice: INotice) => notice.notice_type === "font"),
  );
  // 공지 타입 저장
  const [type, setType] = useState<string>("all");

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  /**
   * 서비스 유형 변경 이벤트 핸들러
   * @param {React.ChangeEvent<HTMLInputElement>} e
   * @returns {void}
   */
  const handleTypeOnChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    if (e.target.id === "all") {
      setNoticesList(all);
      setType("all");
    } else if (e.target.id === "service") {
      setNoticesList(services);
      setType("service");
    } else {
      setNoticesList(fonts);
      setType("font");
    }
  };

  /**
   * 공지사항 목록 조회
   * @param {React.KeyboardEvent<HTMLInputElement>} e
   * @returns {Promise<void>}
   */
  const searchNoticesOnEnter = async (
    e: React.KeyboardEvent<HTMLInputElement>,
  ): Promise<void> => {
    if (e.key === "Enter") {
      try {
        const res = await searchNotices({
          text: e.currentTarget.value,
        });

        if (res.ok && res.notices) {
          setAll(res.notices);
          setServices(
            res.notices.filter((notice) => notice.notice_type === "service"),
          );
          setFonts(
            res.notices.filter((notice) => notice.notice_type === "font"),
          );

          if (type === "all") {
            setNoticesList(res.notices);
          } else if (type === "service") {
            setNoticesList(
              res.notices.filter((notice) => notice.notice_type === "service"),
            );
          } else {
            setNoticesList(
              res.notices.filter((notice) => notice.notice_type === "font"),
            );
          }
        }
      } catch {}
    }
  };

  return (
    <>
      <div className="w-full px-4 flex flex-col justify-center items-center my-16 lg:my-24 mt-8 lg:mt-16 text-theme-2 dark:text-theme-w">
        <div className="notices w-full md:w-182 flex flex-col justify-center">
          <div className="flex items-center mb-6">
            <h2 className="text-2xl text-h-2 dark:text-theme-w font-bold">
              공지사항
            </h2>
            <h3 className="ml-4">폰트 업데이트 & 소식</h3>
          </div>
          <div className="relative mb-10">
            <SearchInput
              onkeyup={searchNoticesOnEnter}
              id="search"
              placeholder="검색어 입력"
              color="light"
            />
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
              marginBottom={1.25}
            />
          </div>

          <div className="flex items-center gap-1.5 mb-4">
            <div>
              <input
                onChange={handleTypeOnChange}
                type="radio"
                id="all"
                name="type"
                className="hidden peer"
                defaultChecked
              />
              <label
                htmlFor="all"
                onMouseDown={(e) => onMouseDown(e, 0.9, true)}
                onMouseUp={onMouseUp}
                onMouseOut={onMouseOut}
                className="w-24 h-9 flex justify-center items-center cursor-pointer rounded-lg text-theme-5 dark:text-theme-d-c peer-checked:text-theme-w peer-checked:dark:text-theme-d-2 peer-checked:bg-theme-h-1 peer-checked:dark:bg-theme-f-8"
              >
                전체<div className="text-sm ml-0.5">({all.length})</div>
              </label>
            </div>
            <div>
              <input
                onChange={handleTypeOnChange}
                type="radio"
                id="service"
                name="type"
                className="hidden peer"
              />
              <label
                htmlFor="service"
                onMouseDown={(e) => onMouseDown(e, 0.9, true)}
                onMouseUp={onMouseUp}
                onMouseOut={onMouseOut}
                className="w-24 h-9 flex justify-center items-center cursor-pointer rounded-lg text-theme-5 dark:text-theme-d-c peer-checked:text-theme-w peer-checked:dark:text-theme-d-2 peer-checked:bg-theme-h-1 peer-checked:dark:bg-theme-f-8"
              >
                서비스
                <div className="text-sm ml-0.5">({services.length})</div>
              </label>
            </div>
            <div>
              <input
                onChange={handleTypeOnChange}
                type="radio"
                id="font"
                name="type"
                className="hidden peer"
              />
              <label
                htmlFor="font"
                onMouseDown={(e) => onMouseDown(e, 0.9, true)}
                onMouseUp={onMouseUp}
                onMouseOut={onMouseOut}
                className="w-24 h-9 flex justify-center items-center cursor-pointer rounded-lg text-theme-5 dark:text-theme-d-c peer-checked:text-theme-w peer-checked:dark:text-theme-d-2 peer-checked:bg-theme-h-1 peer-checked:dark:bg-theme-f-8"
              >
                폰트<div className="text-sm ml-0.5">({fonts.length})</div>
              </label>
            </div>
          </div>
          {noticesList && noticesList.length > 0 ? (
            noticesList.map((notice: INotice) => {
              return (
                <div
                  key={notice.notice_id.toString()}
                  className="notice group w-full flex flex-col gap-3"
                >
                  <input
                    type="checkbox"
                    id={`notice-${notice.notice_id}`}
                    className="hidden peer/expand"
                  />
                  <label
                    htmlFor={`notice-${notice.notice_id}`}
                    className="group/label rounded-lg cursor-pointer border-2 border-transparent bg-theme-f dark:bg-theme-d-3 hover:border-theme-h-1 hover:dark:border-theme-f-8 peer-checked/expand:border-theme-h-1 peer-checked/expand:dark:border-theme-f-8 peer-checked/expand:bg-transparent"
                  >
                    <div className="w-full h-14 text-sm flex justify-between items-center">
                      <div className="flex items-center">
                        <div className="lg:w-20 w-25 shrink-0 flex justify-center items-center">
                          <div className="px-1 border-b-2 border-theme-h-1 dark:border-theme-f-8 selection:bg-transparent">
                            {notice.notice_type === "service"
                              ? "서비스"
                              : "폰트"}
                          </div>
                        </div>
                        <div className="w-full ml-3 selection:bg-transparent">
                          <div className="ellipsed-text">
                            {notice.notice_title}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center mr-5 text-theme-5 dark:text-theme-d-c">
                        <div className="w-20 selection:bg-transparent">
                          {dateUtil.setDate(
                            notice.notice_created_at,
                            "YYYY-MM-DD",
                          )}
                        </div>
                        <i className="text-xs ml-5 duration-100 peer-checked/expand:group-[]/label:rotate-90 fa-solid fa-angle-right"></i>
                      </div>
                    </div>
                  </label>
                  <pre className="font-sans w-full h-0 whitespace-pre-wrap peer-checked/expand:h-auto px-8 peer-checked/expand:py-6 peer-checked/expand:mb-3 text-sm leading-6 duration-100 flex items-center rounded-lg overflow-hidden bg-theme-f dark:bg-theme-d-3">
                    {notice.notice_content}
                  </pre>
                </div>
              );
            })
          ) : (
            <div className="w-full h-20 flex justify-center items-center text-sm text-center border-t border-theme-b dark:border-theme-d-6">
              공지사항을 찾을 수 없습니다.
            </div>
          )}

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
              marginTop={1}
            />
          </div>
        </div>
      </div>
    </>
  );
}
