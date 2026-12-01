import prisma from '@/libs/prisma';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  try {
    const keyword = searchParams.get("keyword") || "";

    const fonts = await prisma.fonts.findMany({
      select: {
        code: true,
        name: true,
        source: true,
        font_family: true,
      },
      where: {
        OR: [
          { name: { contains: keyword } },
          { source: { contains: keyword } },
          { font_family: { contains: keyword } },
        ],
        show_type: true
      },
    });

    return NextResponse.json({
      ok: true,
      msg: "폰트 목록 조회에 성공했습니다.",
      fonts: fonts || [],
      id: fonts.length,
    }, { status: 200 });
  } catch (err) {
    return NextResponse.json({
      ok: false,
      msg: "폰트 목록 조회에 실패했습니다.",
      fonts: [],
      id: undefined,
    }, { status: 500 });
  }

}
