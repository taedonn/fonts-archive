import { badRequest, isNonEmptyString, requireUser } from "@/libs/auth";
import prisma from "@/libs/prisma";
import { NextRequest, NextResponse } from "next/server";
const bcrypt = require('bcrypt');

export async function POST(request: NextRequest) {
  try {
    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const { pw } = body;

    if (!isNonEmptyString(pw)) {
      return badRequest("잘못된 요청입니다.", { compare: false });
    }

    // 세션 유저 본인의 비밀번호만 비교
    const user = await prisma.fontsUser.findFirst({
      select: { user_pw: true },
      where: {
        user_no: auth.user.id,
        auth: "credentials",
      }
    });

    // bcrypt compare
    const compare = user ? bcrypt.compareSync(pw, user.user_pw) === true : false;

    return NextResponse.json({
      ok: true,
      msg: "비밀번호 조회에 성공했습니다.",
      compare: compare,
    }, { status: 200 });
  } catch (err) {
    console.error("비밀번호 조회에 실패했습니다.", err);

    return NextResponse.json({
      ok: false,
      msg: "비밀번호 조회에 실패했습니다.",
      compare: false,
    }, { status: 500 });
  }
}
