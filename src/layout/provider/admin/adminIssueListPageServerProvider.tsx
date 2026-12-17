import { requireAdminPage } from "@/libs/auth";
import { COUNT_LIMIT } from "@/libs/constants";
import prisma from "@/libs/prisma";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import AdminIssueListPage from "../../admin/adminIssueListPage";

export default async function AdminIssueListPageServerProvider({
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
  let page = "1",
    filter = "all",
    search = "",
    count,
    list;

  try {
    await connection();
    await requireAdminPage();
    const {
      page: thisPage = "1",
      filter: thisFilter = "all",
      search: thisSearch = "",
    } = await searchParams;

    const where = {
      OR: [
        { issue_title: { contains: thisSearch } },
        { issue_content: { contains: thisSearch } },
      ],
    };

    const [totalCount, issues] = await prisma.$transaction([
      prisma.fontsIssue.count({ where }),

      prisma.fontsIssue.findMany({
        where,
        orderBy: [{ issue_closed: "asc" }, { issue_id: "desc" }],
        skip: (Number(thisPage) - 1) * COUNT_LIMIT,
        take: COUNT_LIMIT,
      }),
    ]);

    if (page !== thisPage) page = thisPage;
    if (filter !== thisFilter) filter = thisFilter;
    if (search !== thisSearch) search = thisSearch;
    count = Math.ceil(totalCount / COUNT_LIMIT);
    list = issues;
  } catch {
    notFound();
  }

  return (
    <AdminIssueListPage
      page={Number(page)}
      filter={filter}
      search={search}
      count={count}
      list={list}
    />
  );
}
