import AdminUserListPageServerProvider from "@/components/layout/provider/adminUserListPageServerProvider";
import { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "공지 목록 | 폰트 아카이브",
};

export default function Page({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    filter?: string;
    search?: string;
  }>;
}) {
  return (
    <Suspense>
      <AdminUserListPageServerProvider searchParams={searchParams} />
    </Suspense>
  );
}
