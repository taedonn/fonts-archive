import AdminNoticesPageServerProvider from "@/components/layout/provider/adminNoticesPageServerProvider";
import { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "공지 수정 | 폰트 아카이브",
};

export default function Page({
  params,
}: {
  params: Promise<{ noticeId: string }>;
}) {
  return (
    <Suspense>
      <AdminNoticesPageServerProvider params={params} />
    </Suspense>
  );
}
