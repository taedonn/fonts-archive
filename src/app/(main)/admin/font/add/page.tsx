import AdminFontAddPage from "@/components/layout/adminFontAddPage";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "폰트 추가 | 폰트 아카이브",
};

export default async function Page() {
  return <AdminFontAddPage />;
}
