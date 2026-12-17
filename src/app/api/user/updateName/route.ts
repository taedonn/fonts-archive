import { badRequest, isNonEmptyString, requireUser } from "@/libs/auth";
import prisma from "@/libs/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const { name } = body;

    if (!isNonEmptyString(name)) {
      return badRequest();
    }

    const user_no = auth.user.id;
    const user_name = name.trim();

    await prisma.fontsUser.update({
      where: { user_no },
      data: {
        user_name,
        comments: {
          updateMany: {
            where: { user_id: user_no },
            data: { user_name }
          }
        },
        alerts: {
          updateMany: {
            where: { user_no },
            data: { sender_name: user_name }
          }
        }
      },
    });

    return NextResponse.json({
      ok: true,
      msg: "유저명 변경에 성공했습니다.",
    }, { status: 200 });
  } catch (err) {
    console.error("유저명 변경에 실패했습니다.", err);

    return NextResponse.json({
      ok: false,
      msg: "유저명 변경에 실패했습니다.",
    }, { status: 500 });
  }
}
