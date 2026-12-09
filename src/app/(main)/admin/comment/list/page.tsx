import AdminCommentPageServerProvider from "@/layout/provider/admin/adminCommentPageServerProvider";
import { Suspense } from "react";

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
      <AdminCommentPageServerProvider searchParams={searchParams} />
    </Suspense>
  );
}
