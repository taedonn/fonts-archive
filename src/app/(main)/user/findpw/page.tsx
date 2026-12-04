import UserFindpwPage from "@/components/layout/userFindpwPage";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "비밀번호 찾기 | 폰트 아카이브",
};

export default async function Page() {
  return <UserFindpwPage />;
}
