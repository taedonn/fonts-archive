import prisma from "@/libs/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { user_no, img, privacy } = body;

    await prisma.fontsUser.update({
      where: { user_no: user_no },
      data: {
        protected: privacy,
        comments: {
          updateMany: {
            where: { user_id: user_no },
            data: {
              user_privacy: privacy,
              user_image: img,
            }
          }
        },
        alerts: {
          updateMany: {
            where: { user_no: user_no },
            data: { sender_img: img }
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
      msg: "사생활 보호 여부 변경에 성공했습니다.",
    }, { status: 200 });
  } catch (err) {
    return NextResponse.json({
      ok: false,
      msg: "사생활 보호 여부 변경에 실패했습니다.",
      err: err,
    }, { status: 500 });
  }
}