import prisma from "@/libs/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      font_id,
      user_id,
      comment_id,
      comment_user_no,
      report_nickname,
      report_politics,
      report_swearing,
      report_etc,
      report_text,
    } = body;

    const reportObj = {};
    report_politics && Object.assign({ report_politics: { increment: 1 } }, reportObj);
    report_swearing && Object.assign({ report_swearing: { increment: 1 } }, reportObj);
    report_etc && Object.assign({ report_etc: { increment: 1 } }, reportObj);

    const [, comments] = await prisma.$transaction([
      // 1. 신고 생성 및 사용자 정보 업데이트
      prisma.fontsUser.update({
        where: { user_no: Number(comment_user_no) },
        data: {
          nickname_reported: { increment: report_nickname ? 1 : 0 }, // 부적절한 닉네임인 경우 1 추가
          reports: { // 신고 생성
            create: {
              comment_id: Number(comment_id),
              report_font_code: Number(font_id),
              reported_user_id: Number(user_id),
              report_nickname: report_nickname,
              report_politics: report_politics,
              report_swearing: report_swearing,
              report_etc: report_etc,
              report_text: report_text
            }
          },
          comments: {
            update: {  
              where: { comment_id: Number(comment_id) },
              data: reportObj
            }
          }
        },
        include: {
          comments: true,
          reports: true,
        }
      }),
      // 2. 댓글 목록 조회
      prisma.fontsComment.findMany({
        where: {
          font_id: Number(font_id),
          is_deleted: false
        },
        orderBy: [
          { bundle_id: "desc" },
          { bundle_order: "asc" },
          { comment_id: "desc" }
        ],
        include: {
          reports: true
        }
      })
    ])

    return NextResponse.json({
      ok: true,
      msg: "댓글 신고에 성공했습니다.",
      comments: comments,
    }, { status: 200 })
  } catch (err) {
    return NextResponse.json({
      ok: false,
      msg: "댓글 신고에 실패했습니다.",
      err: err,
      comments: [],
    }, { status: 500 });
  }
}