import { getAlertRecipient, isAdminUser, requireUser, toNonNegativeInt } from '@/libs/auth';
import { COUNT_LIMIT } from '@/libs/constants';
import prisma from '@/libs/prisma';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  try {
    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    // refetching 시 새로 추가될 데이터에서 기준이 될 마지막 데이터
    const cursor = toNonNegativeInt(searchParams.get("id") || "");
    const cursorObj = cursor === null ? undefined : { alert_id: cursor };

    // 관리자는 전체 알림, 일반 유저는 본인 알림만 (세션 기준)
    const recipient = isAdminUser(auth.user) ? {} : await getAlertRecipient(auth.user.id);

    const alerts = recipient
      ? await prisma.fontsAlert.findMany({
          where: recipient,
          orderBy: [{ alert_id: "desc" }],
          take: COUNT_LIMIT,
          skip: cursorObj ? 1 : 0,
          cursor: cursorObj
        })
      : [];

    return NextResponse.json({
      ok: true,
      msg: alerts.length > 0 ? "알람 조회에 성공했습니다." : "조회된 알람이 없습니다.",
      alerts: alerts,
      nextId: alerts.length === COUNT_LIMIT ? alerts[COUNT_LIMIT - 1].alert_id : undefined,
    }, { status: 200 });
  } catch (err) {
    console.error("알람 조회에 실패했습니다.", err);

    return NextResponse.json({
      ok: false,
      msg: "알람 조회에 실패했습니다.",
      alerts: [],
      nextId: undefined,
    }, { status: 500 });
  }
}
