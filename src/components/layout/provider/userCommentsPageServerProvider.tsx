import { countLimit } from "@/libs/constants";
import prisma from "@/libs/prisma";
import { authOptions } from "@/pages/api/auth/[...nextauth]";
import { getServerSession } from "next-auth/next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import UserCommentsPage from "../userCommentsPage";

export default async function UserCommentsPageServerProvider({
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
    const { page = 1, filter = "date", search = "" } = await searchParams;
    if (Number(page) !== thisPage) thisPage = Number(page);
    if (filter !== thisFilter) thisFilter = filter;
    if (search !== thisSearch) thisSearch = search;

    // 유저 정보 조회
    const session = await getServerSession(authOptions);
    if (!session || !session.user) notFound();
    const sessionUser = session.user as ISessionUser;

    // 댓글수, 댓글 목록 조회
    const where = {
      user_email: sessionUser.email,
      user_auth: sessionUser.provider,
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
        skip: (Number(page) - 1) * countLimit,
        take: countLimit,
      }),
    ]);

    thisCount = Math.ceil(count / countLimit);
    thisComments = comments;
  } catch {
    notFound();
  }

  if (thisCount === null || thisCount === undefined || !thisComments) {
    notFound();
  }

  return (
    <UserCommentsPage
      count={thisCount}
      comments={thisComments}
      page={thisPage}
      filter={thisFilter}
      search={thisSearch}
    />
  );
}
