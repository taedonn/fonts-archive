import { badRequest, getAlertRecipient, requireUser } from "@/libs/auth";
import prisma from "@/libs/prisma";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    // 세션 유저 본인의 알림만
    const recipient = await getAlertRecipient(auth.user.id);
    if (!recipient) return badRequest("유저 정보가 없습니다.");

    await prisma.fontsAlert.updateMany({
      where: {
        ...recipient,
        alert_read: false,
      },
      data: { alert_read: true }
    });

    return NextResponse.json({
      ok: true,
      msg: "모두 읽음 표시로 변경에 성공했습니다."
    }, { status: 200 });
  } catch (err) {
    console.error("모두 읽음 표시로 변경에 실패했습니다.", err);

    return NextResponse.json({
      ok: false,
      msg: "모두 읽음 표시로 변경에 실패했습니다.",
    }, { status: 500 });
  }
}
