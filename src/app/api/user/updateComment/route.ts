import { badRequest, isNonEmptyString, requireUser, toNonNegativeInt } from "@/libs/auth";
import { findPublicComments } from "@/libs/comment";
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
      // 1. 본인 댓글만 수정 가능
      const result = await tx.fontsComment.updateMany({
        where: {
          comment_id: commentId,
          font_id: fontId,
          user_id: auth.user.id,
          is_deleted: false,
        },
        data: {
          comment: comment,
          updated_at: new Date(),
        }
      });
      if (result.count === 0) return null;

      // 2. 댓글 알림 내용 동기화
      await tx.fontsAlert.updateMany({
        where: { comment_id: commentId },
        data: { sender_content: comment }
      });

      // 3. 업데이트된 댓글 목록 조회
      return await findPublicComments(tx, fontId);
    });

    if (!comments) {
      return NextResponse.json({
        ok: false,
        msg: "수정할 수 있는 댓글이 없습니다.",
        comments: [],
      }, { status: 403 });
    }

    return NextResponse.json({
      ok: true,
      msg: "댓글 수정에 성공했습니다.",
      comments: comments
    }, { status: 200 });
  } catch (err) {
    console.error("댓글 수정에 실패했습니다.", err);

    return NextResponse.json({
      ok: false,
      msg: "댓글 수정에 실패했습니다.",
      comments: [],
    }, { status: 500 });
  }
}
