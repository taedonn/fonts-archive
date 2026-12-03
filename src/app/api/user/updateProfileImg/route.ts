import prisma from "@/libs/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { user_no, img_type } = body;
    const url = `https://fonts-archive.s3.ap-northeast-2.amazonaws.com/fonts-archive-user-${user_no}-profile-img.${img_type}`;

    await prisma.fontsUser.update({
      where: { user_no: user_no },
      data: {
        profile_img: url,
        comments: {
          updateMany: {
            where: { user_id: user_no },
            data: { user_image: url },
          }
        },
        alerts: {
          updateMany: {
            where: { user_no: user_no },
            data: { sender_img: url }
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
      msg: "프로필 이미지 변경에 성공했습니다.",
      url: url,
    }, { status: 200 });
  } catch (err) {
    return NextResponse.json({
      ok: false,
      msg: "프로필 이미지 변경에 실패했습니다.",
      err: err,
    }, { status: 500 });
  }
}