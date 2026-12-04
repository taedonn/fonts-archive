import prisma from "@/libs/prisma";
import { NextRequest, NextResponse } from "next/server";
const bcrypt = require('bcrypt');

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, pw, name } = body;
    const salt = bcrypt.genSaltSync(5);
    const hash = bcrypt.hashSync(pw, salt);
    const userEmailToken = crypto.randomUUID();

    // 유저 정보 생성
    await prisma.fontsUser.create({
      data: {
        user_name: name,
        user_id: id,
        user_pw: hash,
        auth: "credentials",
        user_email_token: userEmailToken,
        user_email_confirm: false,
        profile_img: "/fonts-archive-base-profile-img-" + (Math.floor(Math.random() * 6) + 1) + ".svg"
      }
    });

    return NextResponse.json({
      ok: true,
      msg: "회원가입에 성공했습니다.",
      id: id,
      name: name,
      email_token: userEmailToken,
    }, { status: 200 });
  } catch (err) {
    return NextResponse.json({
      ok: false,
      msg: "회원가입에 실패했습니다.",
      err: err,
      id: null,
      name: null,
      email_token: null,
    }, { status: 500 });
  }
}