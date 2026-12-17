import { requireAdminPage } from "@/libs/auth";
import { COUNT_LIMIT } from "@/libs/constants";
import prisma from "@/libs/prisma";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import AdminCommentPage from "../../admin/adminCommentPage";

export default async function AdminCommentPageServerProvider({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    filter?: string;
    search?: string;
  }>;
}) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  let thisCount,
    thisComments,
    thisPage = 1,
    thisFilter = "date",
    thisSearch = "";

  try {
    await connection();
    await requireAdminPage();
    const { page = 1, filter = "date", search = "" } = await searchParams;
    if (Number(page) !== thisPage) thisPage = Number(page);
    if (filter !== thisFilter) thisFilter = filter;
    if (search !== thisSearch) thisSearch = search;

    // 댓글수, 댓글 목록 조회
    const where = {
      is_deleted: false,
      is_deleted_with_reply: false,
      is_deleted_by_reports: false,
      OR: [
        { font_name: { contains: search } },
        { comment: { contains: search } },
      ],
    };

    const [count, comments] = await prisma.$transaction([
      prisma.fontsComment.count({
        where,
      }),
      prisma.fontsComment.findMany({
        where,
        orderBy:
          filter === "date"
            ? [{ comment_id: "desc" }]
            : [{ font_name: "asc" }, { comment_id: "desc" }],
        skip: (Number(page) - 1) * COUNT_LIMIT,
        take: COUNT_LIMIT,
      }),
    ]);

    thisCount = Math.ceil(count / COUNT_LIMIT);
    thisComments = comments;
  } catch {
    notFound();
  }

  if (thisCount === null || thisCount === undefined || !thisComments) {
    notFound();
  }

  return (
    <AdminCommentPage
      count={thisCount}
      comments={thisComments}
      page={thisPage}
      filter={thisFilter}
      search={thisSearch}
    />
  );
}
