import prisma from "@/libs/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { alert_id } = body;

    await prisma.fontsAlert.update({
      where: { alert_id: alert_id },
      data: { alert_read: true }
    });

    return NextResponse.json({
      ok: true,
      msg: "읽음 표시로 변경에 성공했습니다."
    }, { status: 200 });
  } catch (err) {
    return NextResponse.json({
      ok: false,
      msg: "읽음 표시로 변경에 실패했습니다.",
      err: err,
    }, { status: 500 });
  }
}