import { requireAdmin } from "@/libs/auth";
import prisma from "@/libs/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const { keyword } = body;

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
        ]
      },
    });

    return NextResponse.json({
      ok: true,
      msg: "관리자 권한으로 폰트 목록 조회에 성공했습니다.",
      fonts: fonts,
    }, { status: 200 });
  } catch (err) {
    console.error("관리자 권한으로 폰트 목록 조회에 실패했습니다.", err);

    return NextResponse.json({
      ok: false,
      msg: "관리자 권한으로 폰트 목록 조회에 실패했습니다.",
      fonts: [],
    }, { status: 500 });
  }
}