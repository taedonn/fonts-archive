import { badRequest, requireUser, toNonNegativeInt } from "@/libs/auth";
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
    const report_nickname = body.report_nickname === true;
    const report_politics = body.report_politics === true;
    const report_swearing = body.report_swearing === true;
    const report_etc = body.report_etc === true;
    const report_text = typeof body.report_text === "string" ? body.report_text : "";

    if (
      fontId === null ||
      commentId === null ||
      !(report_nickname || report_politics || report_swearing || report_etc)
    ) {
      return badRequest("잘못된 요청입니다.", { comments: [] });
    }

    const reporterNo = auth.user.id;

    const comments = await prisma.$transaction(async (tx) => {
      // 1. 신고 대상 댓글 조회 (작성자는 DB 기준)
      const target = await tx.fontsComment.findFirst({
        select: { user_id: true },
        where: {
          comment_id: commentId,
          font_id: fontId,
          is_deleted: false,
        },
      });

      // 본인 댓글은 신고 불가
      if (!target || target.user_id === reporterNo) return null;

      // 2. 중복 신고 방지
      const alreadyReported = await tx.fontsUserReport.findFirst({
        select: { report_id: true },
        where: {
          comment_id: commentId,
          reported_user_id: reporterNo,
        },
      });

      if (!alreadyReported) {
        // 3. 신고 생성 및 신고 횟수 반영
        await tx.fontsUser.update({
          where: { user_no: target.user_id },
          data: {
            nickname_reported: { increment: report_nickname ? 1 : 0 }, // 부적절한 닉네임인 경우 1 추가
            reports: { // 신고 생성
              create: {
                comment_id: commentId,
                report_font_code: fontId,
                reported_user_id: reporterNo,
                report_nickname,
                report_politics,
                report_swearing,
                report_etc,
                report_text,
              }
            },
          },
        });

        await tx.fontsComment.update({
          where: { comment_id: commentId },
          data: {
            ...(report_politics && { reported_politics: { increment: 1 } }),
            ...(report_swearing && { reported_swearing: { increment: 1 } }),
            ...(report_etc && { reported_etc: { increment: 1 } }),
          },
        });
      }

      // 4. 댓글 목록 조회
      return await findPublicComments(tx, fontId);
    });

    if (!comments) {
      return badRequest("신고할 수 없는 댓글입니다.", { comments: [] });
    }

    return NextResponse.json({
      ok: true,
      msg: "댓글 신고에 성공했습니다.",
      comments: comments,
    }, { status: 200 })
  } catch (err) {
    console.error("댓글 신고에 실패했습니다.", err);

    return NextResponse.json({
      ok: false,
      msg: "댓글 신고에 실패했습니다.",
      comments: [],
    }, { status: 500 });
  }
}
