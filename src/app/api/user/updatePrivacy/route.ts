import { badRequest, requireUser } from "@/libs/auth";
import prisma from "@/libs/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const { privacy } = body;

    if (typeof privacy !== "boolean") {
      return badRequest();
    }

    const user_no = auth.user.id;

    // 노출할 이미지는 DB 기준으로 결정
    const user = await prisma.fontsUser.findUnique({
      select: { profile_img: true, public_img: true },
      where: { user_no },
    });

    if (!user) return badRequest("유저 정보가 없습니다.");

    const img = privacy ? user.public_img : user.profile_img;

    await prisma.fontsUser.update({
      where: { user_no },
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
            where: { user_no },
            data: { sender_img: img }
          }
        }
      },
    });

    return NextResponse.json({
      ok: true,
      msg: "사생활 보호 여부 변경에 성공했습니다.",
    }, { status: 200 });
  } catch (err) {
    console.error("사생활 보호 여부 변경에 실패했습니다.", err);

    return NextResponse.json({
      ok: false,
      msg: "사생활 보호 여부 변경에 실패했습니다.",
    }, { status: 500 });
  }
}
