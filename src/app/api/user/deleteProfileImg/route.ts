import { requireUser } from "@/libs/auth";
import prisma from "@/libs/prisma";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    const user_no = auth.user.id;
    const randomProfileImg = "/fonts-archive-base-profile-img-" + (Math.floor(Math.random() * 6) + 1) + ".svg";

    await prisma.fontsUser.update({
      where: { user_no },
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
            where: { user_no },
            data: { sender_img: randomProfileImg }
          }
        }
      },
    });

    return NextResponse.json({
      ok: true,
      msg: "프로필 이미지 삭제에 성공했습니다.",
      img: randomProfileImg,
    }, { status: 200 });
  } catch (err) {
    console.error("프로필 이미지 삭제에 실패했습니다.", err);

    return NextResponse.json({
      ok: false,
      msg: "프로필 이미지 삭제에 실패했습니다.",
    }, { status: 500 });
  }
}
