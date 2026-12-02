import prisma from '@/libs/prisma';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  try {
    const text = searchParams.get("text") || "";

    const notices = await prisma.fontsNotice.findMany({
      where: {
        OR: [
          { notice_title: { contains: text } },
          { notice_content: { contains: text } },
        ]
      },
      orderBy: { notice_id: "desc" }
    });

    return NextResponse.json({
      ok: true,
      msg: "공지사항 목록 조회에 성공했습니다.",
      notices: notices,
    }, { status: 200 });
  } catch (err) {
    return NextResponse.json({
      ok: false,
      msg: "공지사항 목록 조회에 실패했습니다.",
      notices: [],
    }, { status: 500 });
  }

}
