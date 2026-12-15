import { COUNT_LIMIT } from '@/libs/constants';
import prisma from '@/libs/prisma';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  try {
    const id = searchParams.get("id") || "";
    const admin = searchParams.get("admin") || "";
    const user_email = searchParams.get("user_email") || "";
    const user_auth = searchParams.get("user_auth") || "";

    // refetching 시 새로 추가될 데이터에서 기준이 될 마지막 데이터
    const cursor = id;
    const cursorObj = cursor === "" ? undefined : { alert_id: parseInt(cursor, 10) };

    let alerts;

    if (admin === "true") { // 관리자일 때
      alerts = await prisma.fontsAlert.findMany({
        orderBy: [{ alert_id: "desc" }],
        take: COUNT_LIMIT,
        skip: cursor !== "" ? 1 : 0,
        cursor: cursorObj
      });
    } else { // 일반 유저일 때
      alerts  = await prisma.fontsAlert.findMany({
        where: {
          recipent_email: user_email,
          recipent_auth: user_auth,
        },
        orderBy: [{ alert_id: "desc" }],
        take: COUNT_LIMIT,
        skip: cursor !== "" ? 1 : 0,
        cursor: cursorObj
      });
    }

    return NextResponse.json({
      ok: true,
      msg: alerts && alerts.length > 0 ? "알람 조회에 성공했습니다." : "조회된 알람이 없습니다.",
      alerts: alerts || [],
      nextId: alerts.length === COUNT_LIMIT ? alerts[COUNT_LIMIT - 1].alert_id : undefined,
    }, { status: 200 });
  } catch (err) {
    return NextResponse.json({
      ok: false,
      msg: "알람 조회에 실패했습니다.",
      alerts: [],
      nextId: undefined,
    }, {status: 500});
  }
}
