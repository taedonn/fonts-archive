import PrivacyPage from "@/components/layout/privacyPage";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "개인정보 처리방침 | 폰트 아카이브",
};

export default async function Page() {
  return <PrivacyPage />;
}
