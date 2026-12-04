import prisma from "@/libs/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { id } = body;

    const user = await prisma.fontsUser.findFirst({
      select: {
        user_id: true,
        auth: true,
      },
      where: {
        user_id: id,
        auth: "credentials",
      }
    });

    if (user) {
      return NextResponse.json({
        ok: true,
        msg: "회원 ID가 이미 존재합니다.",
        isExist: true,
      }, { status: 200 });
    } else {
      return NextResponse.json({
        ok: true,
        msg: "조회된 회원 ID가 없습니다.",
        isExist: false,
      }, { status: 200 });
    }
  } catch (err) {
    return NextResponse.json({
      ok: false,
      msg: "회원 ID 검증에 실패했습니다.",
      isExist: null,
      err: err,
    }, { status: 500 });
  }
}