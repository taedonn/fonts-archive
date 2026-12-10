"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Footer() {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const pathname = usePathname();

  if (pathname === "/") return null;

  return (
    <>
      <div className="h-20"></div>
      <footer className="w-full h-20 px-4 absolute left-0 bottom-0 flex justify-center items-center border-t-2 border-theme-e dark:border-theme-d-3 text-theme-2 dark:text-theme-w">
        <div className="flex tlg:flex-col-reverse tlg:gap-2.5 items-center">
          <div className="flex items-center">
            <div className="w-5 h-5 lg:w-6 lg:h-6 mr-2 relative">
              <Image
                src="/icon.svg"
                alt="로고"
                referrerPolicy="no-referrer"
                fill
              />
            </div>
            <div className="flex items-end text-xs lg:text-sm">
              <h2 className="font-medium">폰트 아카이브,</h2>
              <h3 className="ml-2">
                © 2023 - {new Date().getFullYear()}{" "}
                <Link
                  href="https://taedonn.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-1 hover:underline"
                >
                  태돈
                </Link>
              </h3>
            </div>
          </div>
          <div className="text-xs lg:text-sm flex gap-3 lg:gap-4 lg:ml-8 text-theme-h-1 dark:text-theme-f-8">
            <Link
              href="/terms"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              서비스 이용약관
            </Link>
            <Link
              href="/privacy"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              개인정보 처리방침
            </Link>
            <Link
              href="https://github.com/fonts-archive"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              깃허브 프로젝트
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}
