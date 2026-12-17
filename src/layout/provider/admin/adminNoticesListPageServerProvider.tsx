import { requireAdminPage } from "@/libs/auth";
import { COUNT_LIMIT } from "@/libs/constants";
import prisma from "@/libs/prisma";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import AdminNoticesListPage from "../../admin/adminNoticesListPage";

export default async function AdminNoticesListPageServerProvider({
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
      ...(thisFilter !== "all" && {
        notice_type: thisFilter,
      }),
      OR: [
        { notice_title: { contains: thisSearch } },
        { notice_content: { contains: thisSearch } },
      ],
    };

    const [totalCount, notices] = await prisma.$transaction([
      prisma.fontsNotice.count({
        where,
      }),

      prisma.fontsNotice.findMany({
        where,
        orderBy: {
          notice_id: "desc",
        },
        skip: (Number(thisPage) - 1) * COUNT_LIMIT,
        take: COUNT_LIMIT,
      }),
    ]);

    if (page !== thisPage) page = thisPage;
    if (filter !== thisFilter) filter = thisFilter;
    if (search !== thisSearch) search = thisSearch;
    count = Math.ceil(totalCount / COUNT_LIMIT);
    list = notices;
  } catch {
    notFound();
  }

  return (
    <AdminNoticesListPage
      page={Number(page)}
      filter={filter}
      search={search}
      count={count}
      list={list}
    />
  );
}
