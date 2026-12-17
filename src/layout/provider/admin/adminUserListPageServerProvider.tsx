import { requireAdminPage } from "@/libs/auth";
import { COUNT_LIMIT } from "@/libs/constants";
import prisma from "@/libs/prisma";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import AdminUserListPage from "../../admin/adminUserListPage";

export default async function AdminUserListPageServerProvider({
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
    filter = "date",
    search = "",
    count,
    list;

  try {
    await connection();
    await requireAdminPage();
    const {
      page: thisPage = "1",
      filter: thisFilter = "date",
      search: thisSearch = "",
    } = await searchParams;

    const where = {
      OR: [
        { user_id: { contains: thisSearch } },
        { user_name: { contains: thisSearch } },
      ],
    };

    const [totalCount, users] = await prisma.$transaction([
      prisma.fontsUser.count({ where }),

      prisma.fontsUser.findMany({
        where,
        orderBy:
          thisFilter === "date"
            ? [{ user_no: "desc" }]
            : thisFilter === "name"
              ? [{ user_name: "asc" }, { user_id: "desc" }]
              : [{ nickname_reported: "desc" }, { user_id: "asc" }],
        skip: (Number(thisPage) - 1) * COUNT_LIMIT,
        take: COUNT_LIMIT,
      }),
    ]);

    if (page !== thisPage) page = thisPage;
    if (filter !== thisFilter) filter = thisFilter;
    if (search !== thisSearch) search = thisSearch;
    count = Math.ceil(totalCount / COUNT_LIMIT);
    list = users;
  } catch {
    notFound();
  }

  return (
    <AdminUserListPage
      page={Number(page)}
      filter={filter}
      search={search}
      count={count}
      list={list}
    />
  );
}
