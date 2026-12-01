import MainLayoutServerProvider from "@/components/layout/provider/mainLayoutServerProvider";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <MainLayoutServerProvider>{children}</MainLayoutServerProvider>;
}
