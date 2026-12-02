import NoticesPageServerProvider from "@/components/layout/provider/noticesPageServerProvider";
import { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "공지사항 | 폰트 아카이브",
};

export default async function Page() {
  return (
    <Suspense>
      <NoticesPageServerProvider />
    </Suspense>
  );
}
