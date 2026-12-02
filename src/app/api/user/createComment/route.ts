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
      comment,
    } = body;

    // 관리자 계정
    const admin_email = "taedonn@taedonn.com";
    const admin_auth = "credentials";

    const comments = await prisma.$transaction(async (tx) => {
      // 1. 이전 댓글 조회
      const lastComment = await tx.fontsComment.findFirst({
        where: { font_id: Number(font_id) },
        orderBy: [
          { bundle_id: "desc" },
          { comment_id: "desc" }
        ],
        select: { bundle_id: true }
      });

      // 2. 댓글 생성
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
          depth: 0,
          bundle_id: lastComment ? lastComment.bundle_id + 1 : 0,
          bundle_order: 0,
          is_deleted: false,
          alerts: {
            create: [{
              alert_type: "comment",
              alert_page: font_name,
              alert_link: `/post/${font_family.replaceAll(" ", "+")}#comment-section`,
              sender_name: user_name,
              sender_img: user_image,
              sender_content: comment,
              recipent_email: admin_email,
              recipent_auth: admin_auth,
              user_no: user_id
            }]
          }
        },
        include: { alerts: true }
      });

      // 3. 댓글 목록 조회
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
      msg: "댓글 작성에 성공했습니다.",
      comments: comments
    }, { status: 200 });
  } catch (err) {
    return NextResponse.json({
      ok: false,
      msg: "댓글 작성에 실패했습니다.",
      err: err,
      comments: [],
    }, { status: 500 });
  }
}