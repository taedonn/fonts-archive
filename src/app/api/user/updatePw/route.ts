import prisma from "@/libs/prisma";
import { NextRequest, NextResponse } from "next/server";
const bcrypt = require('bcrypt');

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, pw, auth } = body;
    const salt = bcrypt.genSaltSync(5);
    const hash = bcrypt.hashSync(pw, salt);

    await prisma.fontsUser.updateMany({
      where: {
        user_id: id,
        auth: auth,
      },
      data: { user_pw: hash }
    })

    return NextResponse.json({
      ok: true,
      msg: "비밀번호 변경에 성공했습니다.",
    }, { status: 200 });
  } catch (err) {
    return NextResponse.json({
      ok: false,
      msg: "비밀번호 변경에 실패했습니다.",
      err: err,
    }, { status: 500 });
  }
}