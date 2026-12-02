import prisma from "@/libs/prisma";
import { DeleteObjectsCommand, S3Client } from "@aws-sdk/client-s3";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { user_no, file_name } = body;

    const s3 = new S3Client({
      credentials: {
        accessKeyId: process.env.MY_AWS_ACCESS_KEY as string,
        secretAccessKey: process.env.MY_AWS_SECRET_KEY as string,
      },
      region: process.env.MY_AWS_S3_REGION as string,
    });
    const s3Bucket = process.env.MY_AWS_S3_BUCKET;

    // S3 이미지 삭제
    const deleteParams = {
      Bucket: s3Bucket,
      Delete: {
        Objects: [
          { Key: file_name + "apng" },
          { Key: file_name + "avif" },
          { Key: file_name + "gif" },
          { Key: file_name + "jpg" },
          { Key: file_name + "jpeg" },
          { Key: file_name + "jfif" },
          { Key: file_name + "pjpeg" },
          { Key: file_name + "pjp" },
          { Key: file_name + "png" },
          { Key: file_name + "svg" },
          { Key: file_name + "webp" },
        ],
      },
    }
    await s3.send(new DeleteObjectsCommand(deleteParams));

    await prisma.$transaction(async (tx) => {
      // 1. 댓글 조회
      const comments = await tx.fontsComment.findMany({
        where: { user_id: Number(user_no) },
        select: {
          font_id: true,
          bundle_id: true
        }
      });

      // 2. 댓글, 답글, 다른 유저의 답글까지 모두 삭제
      if (comments.length > 0) {
        const commentsArr = comments.map((comment) => ({
          font_id: comment.font_id,
          bundle_id: comment.bundle_id
        }));

        await tx.fontsComment.deleteMany({
          where: { OR: commentsArr }
        });
      }

      // 3. 좋아요, 신고, 알람 삭제
      await tx.fontsUser.update({
        where: { user_no: Number(user_no) },
        data: {
          liked_fonts: { deleteMany: {} },
          reports: { deleteMany: {} },
          alerts: { deleteMany: {} }
        }
      });

      // 4. 유저 정보 삭제
      return await tx.fontsUser.delete({
        where: { user_no: Number(user_no) }
      });
    });

    return NextResponse.json({
      ok: true,
      msg: "유저 정보 삭제에 성공했습니다."
    }, { status: 200 });
  } catch (err) {
    return NextResponse.json({
      ok: false,
      msg: "유저 정보 삭제에 실패했습니다.",
      err: err,
    }, { status: 500 });
  }
}