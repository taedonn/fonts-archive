import { badRequest, requireUser } from "@/libs/auth";
import imageUtil from "@/utils/imageUtil";
import prisma from "@/libs/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const { img_type } = body;

    const ext = imageUtil.toImageExt(img_type);
    if (!ext) {
      return badRequest("지원하지 않는 이미지 형식입니다.");
    }

    const user_no = auth.user.id;
    const url = `https://fonts-archive.s3.ap-northeast-2.amazonaws.com/${imageUtil.getProfileImgKeyPrefix(user_no)}${ext}`;

    await prisma.fontsUser.update({
      where: { user_no },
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
            where: { user_no },
            data: { sender_img: url }
          }
        }
      },
    });

    return NextResponse.json({
      ok: true,
      msg: "프로필 이미지 변경에 성공했습니다.",
      url: url,
    }, { status: 200 });
  } catch (err) {
    console.error("프로필 이미지 변경에 실패했습니다.", err);

    return NextResponse.json({
      ok: false,
      msg: "프로필 이미지 변경에 실패했습니다.",
    }, { status: 500 });
  }
}
