import prisma from "@/libs/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email_token } = body;
    
    await prisma.fontsUser.updateMany({
      where: {
        user_email_token: email_token,
        auth: "credentials",
      },
      data: { user_email_confirm: true }
    });

    return NextResponse.json({
      ok: true,
      msg: "이메일 검증에 성공했습니다.",
    }, { status: 200 });
  } catch (err) {
    return NextResponse.json({
      ok: false,
      msg: "이메일 검증에 실패했습니다.",
      err: err,
    }, { status: 500 });
  }
}