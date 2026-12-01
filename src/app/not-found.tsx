import ErrorPage from "@/components/layout/errorPage";

export default function Page() {
  return (
    <ErrorPage
      msg={`권한이 없거나\n존재하지 않는 페이지입니다.`}
      code="404: Page Not Found"
    />
  );
}
