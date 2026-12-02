import ConfirmPageServerProvider from "@/components/layout/provider/confirmPageServerProvider";
import { Suspense } from "react";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  return (
    <Suspense>
      <ConfirmPageServerProvider searchParams={searchParams} />
    </Suspense>
  );
}
