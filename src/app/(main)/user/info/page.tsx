import UserInfoPageServerProvider from "@/components/layout/provider/userInfoPageServerProvider";
import { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "회원정보 | 폰트 아카이브",
};

export default async function Page() {
  return (
    <Suspense>
      <UserInfoPageServerProvider />
    </Suspense>
  );
}
