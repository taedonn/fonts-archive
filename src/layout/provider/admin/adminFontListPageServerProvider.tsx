import { requireAdminPage } from "@/libs/auth";
import { COUNT_LIMIT } from "@/libs/constants";
import prisma from "@/libs/prisma";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import AdminFontListPage from "../../admin/adminFontListPage";

export default async function AdminFontListPageServerProvider({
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
    fonts;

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
        { name: { contains: thisSearch } },
        { font_family: { contains: thisSearch } },
      ],
    };

    const [totalCount, thisFonts] = await prisma.$transaction([
      prisma.fonts.count({
        where,
      }),

      prisma.fonts.findMany({
        where,
        orderBy:
          thisFilter === "date"
            ? [{ code: "desc" }]
            : thisFilter === "name"
              ? [{ name: "asc" }, { code: "desc" }]
              : thisFilter === "view"
                ? [{ view: "desc" }, { code: "desc" }]
                : [{ like: "desc" }, { code: "desc" }],
        skip: (Number(thisPage) - 1) * COUNT_LIMIT,
        take: COUNT_LIMIT,
      }),
    ]);

    if (page !== thisPage) page = thisPage;
    if (filter !== thisFilter) filter = thisFilter;
    if (search !== thisSearch) search = thisSearch;
    count = Math.ceil(totalCount / COUNT_LIMIT);
    fonts = thisFonts;
  } catch {
    notFound();
  }

  return (
    <AdminFontListPage
      page={Number(page)}
      filter={filter}
      search={search}
      count={count}
      fonts={fonts}
    />
  );
}
