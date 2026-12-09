import UserCommentsPageServerProvider from "@/layout/provider/user/userCommentsPageServerProvider";
import { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "댓글 목록 | 폰트 아카이브",
};

export default async function Page({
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
      <UserCommentsPageServerProvider searchParams={searchParams} />
    </Suspense>
  );
}
