import { requireAdmin } from "@/libs/auth";
import prisma from "@/libs/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const { id, show_type, created_date, updated_date, title, content } = body;

    await prisma.fontsNotice.update({
      where: { notice_id: Number(id) },
      data: {
        notice_show_type: show_type,
        notice_created_at: created_date,
        notice_updated_at: updated_date,
        notice_title: title,
        notice_content: content,
      }
    });

    return NextResponse.json({
      ok: true,
      msg: "관리자 권한으로 공지사항 수정에 성공했습니다.",
    }, { status: 200 });
  } catch (err) {
    console.error("관리자 권한으로 공지사항 수정에 실패했습니다.", err);

    return NextResponse.json({
      ok: false,
      msg: "관리자 권한으로 공지사항 수정에 실패했습니다.",
    }, { status: 500 });
  }
}