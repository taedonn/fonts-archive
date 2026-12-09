import AdminIssueListPageServerProvider from "@/components/layout/provider/adminIssueListPageServerProvider";
import { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "폰트 제보 목록 | 폰트 아카이브",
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
      <AdminIssueListPageServerProvider searchParams={searchParams} />
    </Suspense>
  );
}
