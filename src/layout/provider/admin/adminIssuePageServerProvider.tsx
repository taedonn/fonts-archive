import { requireAdminPage } from "@/libs/auth";
import prisma from "@/libs/prisma";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import AdminIssuePage from "../../admin/adminIssuePage";

export default async function AdminIssuePageServerProvider({
  params,
}: {
  params: Promise<{ issueId: string }>;
}) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  let issue;

  try {
    await connection();
    await requireAdminPage();
    const { issueId } = await params;

    if (issueId) {
      issue = await prisma.fontsIssue.findUnique({
        where: { issue_id: Number(issueId) },
      });
    } else {
      notFound();
    }
  } catch (err) {
    notFound();
  }

  if (!issue) notFound();

  return <AdminIssuePage issue={issue} />;
}
