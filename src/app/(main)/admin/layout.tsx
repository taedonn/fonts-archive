import AdminLayoutServerProvider from "@/layout/provider/admin/adminLayoutServerProvider";
import { Suspense } from "react";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense>
      <AdminLayoutServerProvider>{children}</AdminLayoutServerProvider>
    </Suspense>
  );
}
