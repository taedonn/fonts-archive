import { badRequest, isNonEmptyString } from "@/libs/auth";
import prisma from "@/libs/prisma";
import { NextRequest, NextResponse } from "next/server";
const bcrypt = require('bcrypt');

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, pw, name } = body;

    // id가 없으면 아래 deleteMany 조건이 사라져 미인증 계정 전체가 삭제되므로 반드시 검증
    if (!isNonEmptyString(id) || !isNonEmptyString(pw) || !isNonEmptyString(name)) {
      return badRequest();
    }

    const salt = bcrypt.genSaltSync(5);
    const hash = bcrypt.hashSync(pw, salt);
    const userEmailToken = crypto.randomUUID();

    const isExist = await prisma.$transaction(async (tx) => {
      // 인증까지 완료된 계정이 있으면 가입 불가
      const verifiedUser = await tx.fontsUser.findFirst({
        select: { user_no: true },
        where: {
          user_id: id,
          auth: "credentials",
          user_email_confirm: true,
        },
      });

      if (verifiedUser) return true;

      // 인증하지 않은 기존 계정은 삭제하고 새로 가입
      // (인증 메일 발송 실패, 메일 분실 등으로 같은 이메일을 다시 쓸 수 있도록)
      await tx.fontsUser.deleteMany({
        where: {
          user_id: id,
          auth: "credentials",
          user_email_confirm: false,
          liked_fonts: { none: {} },
          comments: { none: {} },
          reports: { none: {} },
          alerts: { none: {} },
        },
      });

      // 유저 정보 생성
      await tx.fontsUser.create({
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

      return false;
    });

    if (isExist) {
      return NextResponse.json({
        ok: false,
        msg: "이미 가입된 이메일입니다.",
        id: null,
        name: null,
        email_token: null,
        isExist: true,
      }, { status: 409 });
    }

    return NextResponse.json({
      ok: true,
      msg: "회원가입에 성공했습니다.",
      id: id,
      name: name,
      email_token: userEmailToken,
    }, { status: 200 });
  } catch (err) {
    console.error("회원가입에 실패했습니다.", err);

    return NextResponse.json({
      ok: false,
      msg: "회원가입에 실패했습니다.",
      id: null,
      name: null,
      email_token: null,
    }, { status: 500 });
  }
}