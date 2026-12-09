import AdminIssuePageServerProvider from "@/components/layout/provider/adminIssuePageServerProvider";
import { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "폰트 티켓 | 폰트 아카이브",
};

export default function Page({
  params,
}: {
  params: Promise<{ issueId: string }>;
}) {
  return (
    <Suspense>
      <AdminIssuePageServerProvider params={params} />
    </Suspense>
  );
}
