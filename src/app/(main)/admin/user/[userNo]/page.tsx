import AdminUserPageServerProvider from "@/components/layout/provider/adminUserPageServerProvider";
import { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "유저 상세 정보 | 폰트 아카이브",
};

export default function Page({
  params,
}: {
  params: Promise<{ userNo: string }>;
}) {
  return (
    <Suspense>
      <AdminUserPageServerProvider params={params} />
    </Suspense>
  );
}
