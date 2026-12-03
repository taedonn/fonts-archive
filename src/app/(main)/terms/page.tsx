import TermsPage from "@/components/layout/termsPage";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "서비스 이용약관 | 폰트 아카이브",
};

export default async function Page() {
  return <TermsPage />;
}
