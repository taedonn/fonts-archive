import { badRequest, isNonEmptyString } from "@/libs/auth";
import prisma from "@/libs/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email_token } = body;

    // 토큰이 없으면 where 조건이 사라져 전체 계정이 인증되므로 반드시 검증
    if (!isNonEmptyString(email_token)) {
      return badRequest();
    }

    const result = await prisma.fontsUser.updateMany({
      where: {
        user_email_token: email_token,
        auth: "credentials",
      },
      data: { user_email_confirm: true }
    });

    if (result.count === 0) {
      return NextResponse.json({
        ok: false,
        msg: "유효하지 않은 인증 토큰입니다.",
      }, { status: 404 });
    }

    return NextResponse.json({
      ok: true,
      msg: "이메일 검증에 성공했습니다.",
    }, { status: 200 });
  } catch (err) {
    console.error("이메일 검증에 실패했습니다.", err);

    return NextResponse.json({
      ok: false,
      msg: "이메일 검증에 실패했습니다.",
    }, { status: 500 });
  }
}
