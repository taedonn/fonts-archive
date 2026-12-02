import prisma from "@/libs/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { font_id, comment_id, comment } = body;

    const comments = await prisma.$transaction(async (tx) => {
      // 1. 댓글 수정
      await tx.fontsComment.update({
        where: { comment_id: Number(comment_id) },
        data: {
          comment: comment,
          updated_at: new Date(),
          alerts: {
            updateMany: {
              where: { comment_id: Number(comment_id) },
              data: { sender_content: comment }
            }
          }
        }
      });

      // 2. 업데이트된 댓글 목록 조회
      return await tx.fontsComment.findMany({
        where: {
          font_id: Number(font_id),
          is_deleted: false
        },
        orderBy: [
          { bundle_id: "desc" },
          { bundle_order: "asc" },
          { comment_id: "desc" }
        ],
        include: { reports: true }
      });
    });

    return NextResponse.json({
      ok: true,
      msg: "댓글 수정에 성공했습니다.",
      comments: comments
    }, { status: 200 });
  } catch (err) {
    return NextResponse.json({
      ok: false,
      msg: "댓글 수정에 실패했습니다.",
      err: err,
      comments: [],
    }, { status: 500 });
  }
}