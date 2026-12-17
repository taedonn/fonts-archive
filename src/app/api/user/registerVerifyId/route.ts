import { badRequest, isNonEmptyString } from "@/libs/auth";
import prisma from "@/libs/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { id } = body;

    if (!isNonEmptyString(id)) {
      return badRequest();
    }

    const user = await prisma.fontsUser.findFirst({
      select: {
        user_id: true,
        auth: true,
      },
      where: {
        user_id: id,
        auth: "credentials",
        // 인증하지 않은 계정은 다시 가입할 수 있으므로 중복으로 보지 않음
        user_email_confirm: true,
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
    console.error("회원 ID 검증에 실패했습니다.", err);

    return NextResponse.json({
      ok: false,
      msg: "회원 ID 검증에 실패했습니다.",
      isExist: null,
    }, { status: 500 });
  }
}