import { badRequest, getAlertRecipient, isAdminUser, requireUser, toNonNegativeInt } from "@/libs/auth";
import prisma from "@/libs/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const alertId = toNonNegativeInt(body.alert_id);

    if (alertId === null) {
      return badRequest();
    }

    // 관리자는 전체 알림, 일반 유저는 본인 알림만
    const recipient = isAdminUser(auth.user) ? {} : await getAlertRecipient(auth.user.id);
    if (!recipient) return badRequest("유저 정보가 없습니다.");

    await prisma.fontsAlert.updateMany({
      where: { alert_id: alertId, ...recipient },
      data: { alert_read: true }
    });

    return NextResponse.json({
      ok: true,
      msg: "읽음 표시로 변경에 성공했습니다."
    }, { status: 200 });
  } catch (err) {
    console.error("읽음 표시로 변경에 실패했습니다.", err);

    return NextResponse.json({
      ok: false,
      msg: "읽음 표시로 변경에 실패했습니다.",
    }, { status: 500 });
  }
}
