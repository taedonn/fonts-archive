import { badRequest, isNonEmptyString, requireUser, toNonNegativeInt } from "@/libs/auth";
import { findCommentAuthor, findCommentFont, findPublicComments } from "@/libs/comment";
import prisma from "@/libs/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const fontId = toNonNegativeInt(body.font_id);
    const commentId = toNonNegativeInt(body.comment_id);
    const comment = body.comment;

    if (fontId === null || commentId === null || !isNonEmptyString(comment)) {
      return badRequest("잘못된 요청입니다.", { comments: [] });
    }

    const comments = await prisma.$transaction(async (tx) => {
      // 1. 작성자, 폰트, 답글 대상 댓글 조회 (클라이언트 값 대신 DB 기준)
      const author = await findCommentAuthor(tx, auth.user.id);
      const font = await findCommentFont(tx, fontId);
      const target = await tx.fontsComment.findFirst({
        select: { bundle_id: true, user_email: true, user_auth: true },
        where: {
          comment_id: commentId,
          font_id: fontId,
          is_deleted: false,
        },
      });
      if (!author || !font || !target) return null;

      // 2. 번들 조회
      const bundle = await tx.fontsComment.findMany({
        where: {
          is_deleted: false,
          font_id: fontId,
          bundle_id: target.bundle_id
        },
        select: { comment_id: true }
      });

      // 3. 댓글과 답글이 다른 계정이면 알림 생성
      const generateAlert =
        target.user_email !== author.user_email || target.user_auth !== author.user_auth;

      // 4. 답글 생성
      await tx.fontsComment.create({
        data: {
          ...author,
          font_id: fontId,
          font_name: font.name,
          font_family: font.font_family,
          comment,
          depth: 1,
          bundle_id: target.bundle_id,
          bundle_order: bundle.length,
          is_deleted: false,
          alerts: {
            create: generateAlert
              ? [{
                  alert_type: "reply",
                  alert_page: font.name,
                  alert_link: `/post/${font.font_family.replaceAll(" ", "+")}#c${commentId}`,
                  sender_name: author.user_name,
                  sender_img: author.user_image,
                  sender_content: comment,
                  recipent_email: target.user_email,
                  recipent_auth: target.user_auth,
                  user_no: author.user_id
                }]
              : []
          }
        }
      });

      // 5. 댓글 목록 조회
      return await findPublicComments(tx, fontId);
    });

    if (!comments) {
      return badRequest("답글을 작성할 댓글이 없습니다.", { comments: [] });
    }

    return NextResponse.json({
      ok: true,
      msg: "답글 생성에 성공했습니다.",
      comments: comments
    }, { status: 200 });
  } catch (err) {
    console.error("답글 생성에 실패했습니다.", err);

    return NextResponse.json({
      ok: false,
      msg: "답글 생성에 실패했습니다.",
      comments: [],
    }, { status: 500 });
  }
}
