import IssuePage from "@/layout/issuePage";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "문의하기 | 폰트 아카이브",
};

export default async function Page() {
  return <IssuePage />;
}
