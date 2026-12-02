import prisma from "@/libs/prisma";
import { NextRequest, NextResponse } from "next/server";
const bcrypt = require('bcrypt');

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, pw, auth } = body;

    const user = await prisma.fontsUser.findFirst({
      select: {
        user_id: true,
        user_pw: true,
        auth: true,
      },
      where: {
        user_id: id as string,
        auth: auth as string,
      }
    });

    // bcrypt compare
    const compare = user
      ? bcrypt.compareSync(pw, user.user_pw)
        ? true
        : false
      : false;

    return NextResponse.json({
      ok: true,
      msg: "비밀번호 조회에 성공했습니다.",
      compare: compare,
    }, { status: 200 });
  } catch (err) {
    return NextResponse.json({
      ok: false,
      msg: "비밀번호 조회에 실패했습니다.",
      compare: false,
      err: err,
    }, { status: 500 });
  }
}