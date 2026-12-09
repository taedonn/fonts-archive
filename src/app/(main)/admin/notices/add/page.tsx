import AdminNoticesAddPage from "@/components/layout/adminNoticesAddPage";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "공지 추가 | 폰트 아카이브",
};

export default function Page() {
  return <AdminNoticesAddPage />;
}
