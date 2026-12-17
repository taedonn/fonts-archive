import { badRequest, isNonEmptyString, requireUser, toNonNegativeInt } from "@/libs/auth";
import { findCommentAuthor, findCommentFont, findPublicComments } from "@/libs/comment";
import prisma from "@/libs/prisma";
import { NextRequest, NextResponse } from "next/server";

// 관리자 계정
const ADMIN_EMAIL = "taedonn@taedonn.com";
const ADMIN_AUTH = "credentials";

export async function POST(request: NextRequest) {
  try {
    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const fontId = toNonNegativeInt(body.font_id);
    const comment = body.comment;

    if (fontId === null || !isNonEmptyString(comment)) {
      return badRequest("잘못된 요청입니다.", { comments: [] });
    }

    const comments = await prisma.$transaction(async (tx) => {
      // 1. 작성자, 폰트 정보 조회 (클라이언트 값 대신 DB 기준)
      const author = await findCommentAuthor(tx, auth.user.id);
      const font = await findCommentFont(tx, fontId);
      if (!author || !font) return null;

      // 2. 이전 댓글 조회
      const lastComment = await tx.fontsComment.findFirst({
        where: { font_id: fontId },
        orderBy: [
          { bundle_id: "desc" },
          { comment_id: "desc" }
        ],
        select: { bundle_id: true }
      });

      // 3. 댓글 생성
      await tx.fontsComment.create({
        data: {
          ...author,
          font_id: fontId,
          font_name: font.name,
          font_family: font.font_family,
          comment,
          depth: 0,
          bundle_id: lastComment ? lastComment.bundle_id + 1 : 0,
          bundle_order: 0,
          is_deleted: false,
          alerts: {
            create: [{
              alert_type: "comment",
              alert_page: font.name,
              alert_link: `/post/${font.font_family.replaceAll(" ", "+")}#comment-section`,
              sender_name: author.user_name,
              sender_img: author.user_image,
              sender_content: comment,
              recipent_email: ADMIN_EMAIL,
              recipent_auth: ADMIN_AUTH,
              user_no: author.user_id
            }]
          }
        },
      });

      // 4. 댓글 목록 조회
      return await findPublicComments(tx, fontId);
    });

    if (!comments) {
      return badRequest("잘못된 요청입니다.", { comments: [] });
    }

    return NextResponse.json({
      ok: true,
      msg: "댓글 작성에 성공했습니다.",
      comments: comments
    }, { status: 200 });
  } catch (err) {
    console.error("댓글 작성에 실패했습니다.", err);

    return NextResponse.json({
      ok: false,
      msg: "댓글 작성에 실패했습니다.",
      comments: [],
    }, { status: 500 });
  }
}
