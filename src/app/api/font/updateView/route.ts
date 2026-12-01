import prisma from "@/libs/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { code } = body;

    await prisma.fonts.update({
      where: { code },
      data: { view: { increment: 1 } }
    });

    return NextResponse.json({
      ok: true,
      msg: "조회수 업데이트에 성공했습니다.",
    }, { status: 200 });
  } catch (err) {
    return NextResponse.json({
      ok: false,
      msg: "조회수 업데이트에 실패했습니다.",
      err: err,
    }, { status: 500 });
  }
}