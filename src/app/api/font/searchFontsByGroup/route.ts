import prisma from '@/libs/prisma';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  try {
    const name = searchParams.get("name") || "";
    const source = searchParams.get("source") || "";

    const fonts = await prisma.fonts.findMany({
      select: {
        name: true,
        font_family: true
      },
      where: {
        source: source,
        NOT: [{ name: name }]
      }
    });

    return NextResponse.json({
      ok: true,
      msg: "폰트 목록 조회에 성공했습니다.",
      fonts: fonts || [],
    }, { status: 200 });
  } catch (err) {
    return NextResponse.json({
      ok: false,
      msg: "폰트 목록 조회에 실패했습니다.",
      fonts: [],
    }, { status: 500 });
  }

}
