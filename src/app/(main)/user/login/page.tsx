import UserLoginPage from "@/components/layout/userLoginPage";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "로그인 | 폰트 아카이브",
};

export default async function Page() {
  return <UserLoginPage />;
}
