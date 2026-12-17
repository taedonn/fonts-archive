import { badRequest, isNonEmptyString, requireUser } from "@/libs/auth";
import prisma from "@/libs/prisma";
import { NextRequest, NextResponse } from "next/server";
const bcrypt = require('bcrypt');

export async function POST(request: NextRequest) {
  try {
    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const { current_pw, pw } = body;

    if (!isNonEmptyString(current_pw) || !isNonEmptyString(pw)) {
      return badRequest();
    }

    // 세션 유저 기준으로 조회 (credentials 계정만 비밀번호 변경 가능)
    const user = await prisma.fontsUser.findFirst({
      select: { user_no: true, user_pw: true },
      where: {
        user_no: auth.user.id,
        auth: "credentials",
      },
    });

    if (!user || !bcrypt.compareSync(current_pw, user.user_pw)) {
      return NextResponse.json({
        ok: false,
        msg: "현재 비밀번호가 일치하지 않습니다.",
      }, { status: 400 });
    }

    const salt = bcrypt.genSaltSync(5);
    const hash = bcrypt.hashSync(pw, salt);

    await prisma.fontsUser.update({
      where: { user_no: user.user_no },
      data: { user_pw: hash }
    });

    return NextResponse.json({
      ok: true,
      msg: "비밀번호 변경에 성공했습니다.",
    }, { status: 200 });
  } catch (err) {
    console.error("비밀번호 변경에 실패했습니다.", err);

    return NextResponse.json({
      ok: false,
      msg: "비밀번호 변경에 실패했습니다.",
    }, { status: 500 });
  }
}
