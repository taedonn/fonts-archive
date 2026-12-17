import { requireAdmin } from "@/libs/auth";
import prisma from "@/libs/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const {
      user_no,
      user_name,
      user_pw,
      user_email_confirm,
      user_email_token,
      profile_img,
      nickname_reported,
    } = body;

    await prisma.fontsUser.update({
      where: { user_no: Number(user_no) },
      data: {
        profile_img: profile_img,
        user_name: user_name,
        nickname_reported: Number(nickname_reported),
        user_pw: user_pw,
        user_email_confirm: user_email_confirm,
        user_email_token: user_email_token,
      }
    });

  return NextResponse.json({
    ok: true,
    msg: "관리자 권한으로 유저 정보 수정에 성공했습니다.",
  }, { status: 200 });
  } catch (err) {
    console.error("관리자 권한으로 유저 정보 수정에 실패했습니다.", err);

    return NextResponse.json({
      ok: false,
      msg: "관리자 권한으로 유저 정보 수정에 실패했습니다.",
    }, { status: 500 });
  }
}