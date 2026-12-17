import { badRequest, requireUser, toNonNegativeInt } from "@/libs/auth";
import prisma from "@/libs/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const font_id = toNonNegativeInt(body.font_id);
    const comment_id = toNonNegativeInt(body.comment_id);
    const bundle_id = toNonNegativeInt(body.bundle_id);

    if (font_id === null || comment_id === null || bundle_id === null) {
      return badRequest();
    }

    const result = await prisma.$transaction(async (tx) => {
      // 1. 번들 ID 조회
      const bundle = await tx.fontsComment.findMany({
        where: {
          is_deleted: false,
          font_id: font_id,
          bundle_id: bundle_id
        },
        select: {
          comment_id: true,
          depth: true,
          user_id: true,
        }
      });

      // 2. 해당 댓글 조회
      const comment = bundle.find(
        (item) => item.comment_id === comment_id
      );

      // 3. 댓글이 존재하지 않거나 본인 댓글이 아니면 종료
      if (!comment || comment.user_id !== auth.user.id) {
        return null;
      }

      // 4. 삭제 상태 결정
      const isDeleted = comment.depth === 1 || bundle.length === 1;

      // 5. 댓글 업데이트 및 관련 데이터 삭제
      return await tx.fontsComment.update({
        where: { comment_id: comment_id },
        data: {
          ...(isDeleted
            ? { is_deleted: true }
            : { is_deleted_with_reply: true }),
          deleted_at: new Date(),
          reports: { deleteMany: {} },
          alerts: { deleteMany: {} }
        }
      });
    });

    if (!result) {
      return NextResponse.json({
        ok: false,
        msg: "삭제할 댓글이 없습니다.",
      }, { status: 404 });
    }

    return NextResponse.json({
      ok: true,
      msg: "댓글 삭제에 성공했습니다.",
    }, { status: 200 });
  } catch (err) {
    console.error("댓글 삭제에 실패했습니다.", err);

    return NextResponse.json({
      ok: false,
      msg: "댓글 삭제에 실패했습니다.",
    }, { status: 500 });
  }
}