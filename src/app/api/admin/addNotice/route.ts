import prisma from "@/libs/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { notice_type, notice_title, notice_content } = body;

    await prisma.fontsNotice.create({
      data: {
        notice_type: notice_type,
        notice_title: notice_title,
        notice_content: notice_content,
      }
    });

    return NextResponse.json({
      ok: true,
      msg: "관리자 권한으로 공지사항 추가에 성공했습니다.",
    }, { status: 200 });
  } catch (err) {
    return NextResponse.json({
      ok: false,
      msg: "관리자 권한으로 공지사항 추가에 실패했습니다.",
      err: err,
    }, { status: 500 });
  }
}