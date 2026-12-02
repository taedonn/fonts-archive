import prisma from "@/libs/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      font_id,
      font_name,
      font_family,
      user_id,
      user_name,
      user_email,
      user_auth,
      user_image,
      user_privacy,
      recipent_email,
      recipent_auth,
      comment_id,
      comment,
      bundle_id,
    } = body;

    const comments = await prisma.$transaction(async (tx) => {
      // 1. 댓글과 답글이 다른 계정이면 알림 생성
      const generateAlert = recipent_email !== user_email || recipent_auth !== user_auth;

      // 2. 번들 ID 조회
      const bundle = await tx.fontsComment.findMany({
        where: {
          is_deleted: false,
          font_id: Number(font_id),
          bundle_id: Number(bundle_id)
        },
        select: { comment_id: true }
      });

      // 3. 번들이 존재하는 경우 답글 생성
      if (bundle.length > 0) {
        await tx.fontsComment.create({
          data: {
            font_id: Number(font_id),
            font_name,
            font_family,
            user_id: Number(user_id),
            user_name,
            user_email,
            user_auth,
            user_image,
            user_privacy,
            comment,
            depth: 1,
            bundle_id: Number(bundle_id),
            bundle_order: bundle.length,
            is_deleted: false,
            alerts: {
              create: generateAlert
                ? [{
                    alert_type: "reply",
                    alert_page: font_name,
                    alert_link: `/post/${font_family.replaceAll(" ", "+")}#c${comment_id}`,
                    sender_name: user_name,
                    sender_img: user_image,
                    sender_content: comment,
                    recipent_email,
                    recipent_auth,
                    user_no: user_id
                  }]
                : []
            }
          }
        });
      }

      // 4. 댓글 목록 조회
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
      msg: "답글 생성에 성공했습니다.",
      comments: comments
    }, { status: 200 });
  } catch (err) {
    return NextResponse.json({
      ok: false,
      msg: "답글 생성에 실패했습니다.",
      err: err,
      comments: [],
    }, { status: 500 });
  }
}