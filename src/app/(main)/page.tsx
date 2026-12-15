import IndexPage from "@/layout/indexPage";
import { Suspense } from "react";

export default async function Page() {
  return (
    <Suspense>
      <IndexPage />
    </Suspense>
  );
}
