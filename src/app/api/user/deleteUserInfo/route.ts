import { requireUser } from "@/libs/auth";
import imageUtil from "@/utils/imageUtil";
import prisma from "@/libs/prisma";
import { DeleteObjectsCommand, S3Client } from "@aws-sdk/client-s3";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    const user_no = auth.user.id;

    await prisma.$transaction(async (tx) => {
      // 1. 댓글 조회
      const comments = await tx.fontsComment.findMany({
        where: { user_id: user_no },
        select: {
          comment_id: true,
          font_id: true,
          bundle_id: true,
          depth: true,
        }
      });

      // 2. 삭제 대상: 본인 댓글(depth 0)은 번들 전체(다른 유저 답글 포함), 본인 답글(depth 1)은 해당 답글만
      if (comments.length > 0) {
        const bundles = comments
          .filter((comment) => comment.depth === 0)
          .map((comment) => ({
            font_id: comment.font_id,
            bundle_id: comment.bundle_id
          }));
        const replyIds = comments
          .filter((comment) => comment.depth !== 0)
          .map((comment) => comment.comment_id);

        const targets = await tx.fontsComment.findMany({
          where: {
            OR: [
              ...bundles,
              ...(replyIds.length > 0 ? [{ comment_id: { in: replyIds } }] : []),
            ]
          },
          select: { comment_id: true }
        });
        const targetIds = targets.map((target) => target.comment_id);

        // 삭제되는 댓글에 연결된 신고, 알림도 함께 삭제
        await tx.fontsUserReport.deleteMany({ where: { comment_id: { in: targetIds } } });
        await tx.fontsAlert.deleteMany({ where: { comment_id: { in: targetIds } } });
        await tx.fontsComment.deleteMany({ where: { comment_id: { in: targetIds } } });
      }

      // 3. 좋아요, 신고, 알람 삭제 (좋아요한 폰트는 삭제 후 좋아요 수 동기화)
      const likedFonts = await tx.fontsLiked.findMany({
        where: { user_id: user_no },
        select: { font_id: true },
      });

      await tx.fontsUser.update({
        where: { user_no: user_no },
        data: {
          liked_fonts: { deleteMany: {} },
          reports: { deleteMany: {} },
          alerts: { deleteMany: {} }
        }
      });

      for (const { font_id } of likedFonts) {
        const likeCount = await tx.fontsLiked.count({ where: { font_id } });
        await tx.fonts.update({
          where: { code: font_id },
          data: { like: likeCount },
        });
      }

      // 4. 유저 정보 삭제
      return await tx.fontsUser.delete({
        where: { user_no: user_no }
      });
    }, { timeout: 15000 });

    // S3 프로필 이미지 삭제 (DB 삭제 후 진행, 실패해도 탈퇴는 완료 처리)
    try {
      const s3 = new S3Client({
        credentials: {
          accessKeyId: process.env.MY_AWS_ACCESS_KEY as string,
          secretAccessKey: process.env.MY_AWS_SECRET_KEY as string,
        },
        region: process.env.MY_AWS_S3_REGION as string,
      });
      const fileName = imageUtil.getProfileImgKeyPrefix(user_no);

      await s3.send(new DeleteObjectsCommand({
        Bucket: process.env.MY_AWS_S3_BUCKET,
        Delete: {
          Objects: imageUtil.IMAGE_EXTS.map((ext) => ({ Key: fileName + ext })),
        },
      }));
    } catch (err) {
      console.error("프로필 이미지 삭제에 실패했습니다.", err);
    }

    return NextResponse.json({
      ok: true,
      msg: "유저 정보 삭제에 성공했습니다."
    }, { status: 200 });
  } catch (err) {
    console.error("유저 정보 삭제에 실패했습니다.", err);

    return NextResponse.json({
      ok: false,
      msg: "유저 정보 삭제에 실패했습니다.",
    }, { status: 500 });
  }
}