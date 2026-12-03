import prisma from "@/libs/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { user_no, name } = body;

    await prisma.fontsUser.update({
      where: { user_no: user_no },
      data: {
        user_name: name,
        comments: {
          updateMany: {
            where: { user_id: user_no },
            data: { user_name: name }
          }
        },
        alerts: {
          updateMany: {
            where: { user_no: user_no },
            data: { sender_name: name }
          }
        }
      },
      include: {
        comments: true,
        alerts: true,
      },
    });

    return NextResponse.json({
      ok: true,
      msg: "유저명 변경에 성공했습니다.",
    }, { status: 200 });
  } catch (err) {
    return NextResponse.json({
      ok: false,
      msg: "유저명 변경에 실패했습니다.",
      err: err,
    }, { status: 500 });
  }
}