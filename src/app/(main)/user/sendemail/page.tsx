import UserSendEmailPageServerProvider from "@/components/layout/provider/userSendEmailPageServerProvider";
import { Suspense } from "react";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{
    token?: string;
  }>;
}) {
  return (
    <Suspense>
      <UserSendEmailPageServerProvider searchParams={searchParams} />
    </Suspense>
  );
}
