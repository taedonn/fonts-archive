import prisma from "@/libs/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { font_id, comment_id, bundle_id } = body;

    const result = await prisma.$transaction(async (tx) => {
      // 1. 번들 ID 조회
      const bundle = await tx.fontsComment.findMany({
        where: {
          is_deleted: false,
          font_id: Number(font_id),
          bundle_id: Number(bundle_id)
        },
        select: {
          comment_id: true,
          depth: true
        }
      });

      // 2. 번들에서 해당 댓글 조회
      const comment = bundle.find(
        (item) => item.comment_id === Number(comment_id)
      );

      // 댓글이 존재하지 않으면 종료
      if (!comment) {
        return null;
      }

      // 3. 삭제 상태 결정
      const isDeleted = comment.depth === 1 || bundle.length === 1;

      // 4. 댓글 업데이트 및 관련 데이터 삭제
      return await tx.fontsComment.update({
        where: { comment_id: Number(comment_id) },
        data: {
          ...(isDeleted
            ? { is_deleted: true }
            : { is_deleted_by_reports: true }),
          deleted_at: new Date(),
          reports: { deleteMany: {} },
          alerts: { deleteMany: {} }
        }
      });
    });

    return NextResponse.json({
      ok: true,
      msg: !result?.comment ? "삭제할 댓글이 없습니다." : "댓글 삭제에 성공했습니다."
    }, { status: 200 });
  } catch (err) {
    return NextResponse.json({
      ok: false,
      msg: "댓글 삭제에 실패했습니다.",
      err: err,
    }, { status: 500 });
  }
}