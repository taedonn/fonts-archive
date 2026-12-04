import AdminFontEditPageServerProvider from "@/components/layout/provider/adminFontEditPageServerProvider";
import { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "폰트 수정 | 폰트 아카이브",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{
    code?: string;
  }>;
}) {
  return (
    <Suspense>
      <AdminFontEditPageServerProvider searchParams={searchParams} />
    </Suspense>
  );
}
