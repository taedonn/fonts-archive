import prisma from "@/libs/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { user_no } = body;
    const randomProfileImg = "/fonts-archive-base-profile-img-" + (Math.floor(Math.random() * 6) + 1) + ".svg";

    await prisma.fontsUser.update({
      where: { user_no: user_no },
      data: {
        profile_img: randomProfileImg,
        comments: {
          updateMany: {
            where: { user_id: user_no },
            data: { user_image: randomProfileImg }
          }
        },
        alerts: {
          updateMany: {
            where: { user_no: user_no },
            data: { sender_img: randomProfileImg }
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
      msg: "이미지 업로드 URL 추출에 성공했습니다.",
      img: randomProfileImg,
    }, { status: 200 });
  } catch (err) {
    return NextResponse.json({
      ok: false,
      msg: "이미지 업로드 URL 추출에 실패했습니다.",
      err: err,
    }, { status: 500 });
  }
}