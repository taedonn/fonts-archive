import IndexPage from "@/layout/indexPage";
import { getDeviceTypeServer } from "@/libs/common";
import { headers } from "next/headers";
import { Suspense } from "react";

export default async function Page() {
  // 기기
  const deviceType = getDeviceTypeServer(await headers());

  return (
    <Suspense>
      <IndexPage deviceType={deviceType} />
    </Suspense>
  );
}
