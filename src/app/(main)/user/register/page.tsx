import UserRegisterPage from "@/components/layout/userRegisterPage";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "회원가입 | 폰트 아카이브",
};

export default async function Page() {
  return <UserRegisterPage />;
}
