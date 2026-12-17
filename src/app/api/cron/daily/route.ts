import prisma from "@/libs/prisma";
import { NextResponse } from "next/server";

// 신고 처리 기준 횟수
const REPORT_THRESHOLD = 10;

export async function GET() {
  const now = new Date();

  // 7일 전 기준일
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  // 작업별 결과 (서로 독립적으로 실행되어 하나가 실패해도 나머지는 수행됨)
  const result: Record<string, unknown> = {};
  const failedTasks: string[] = [];

  const runTask = async (
    name: string,
    task: () => Promise<Record<string, unknown>>,
  ): Promise<void> => {
    try {
      Object.assign(result, await task());
    } catch (err) {
      failedTasks.push(name);
      console.error(`Cron job [${name}] 수행에 실패했습니다.`, err);
    }
  };

  await runTask("purgeDeletedComments", () => purgeDeletedComments(sevenDaysAgo));
  await runTask("renameReportedNicknames", renameReportedNicknames);
  await runTask("hideReportedComments", hideReportedComments);
  await runTask("deleteUnverifiedUsers", () => deleteUnverifiedUsers(sevenDaysAgo));

  if (failedTasks.length > 0) {
    return NextResponse.json({
      msg: "Cron job 수행을 정상적으로 마치지 못했습니다.",
      failedTasks,
      ...result,
    }, { status: 500 });
  }

  return NextResponse.json({
    msg: "Cron job 수행을 정상적으로 마쳤습니다.",
    ...result,
  }, { status: 200 });
}

/**
 * 삭제된 지 7일이 지난 댓글과 관련 데이터(신고, 알림) 영구 삭제
 * - 신고 → 알림 → 댓글 순서로 지워야 하므로 이 작업만 트랜잭션으로 묶음
 * - 답글이 있어 is_deleted_with_reply 로 표시된 댓글은 의도적으로 남겨둠
 */
async function purgeDeletedComments(sevenDaysAgo: Date) {
  return prisma.$transaction(async (tx) => {
    const expiredComments = await tx.fontsComment.findMany({
      where: {
        is_deleted: true,
        deleted_at: { lt: sevenDaysAgo },
      },
      select: { comment_id: true },
    });
    const commentIds = expiredComments.map((comment) => comment.comment_id);

    if (commentIds.length === 0) {
      return {
        deletedCommentIds: [],
        deletedComments: 0,
        deletedReports: 0,
        deletedAlerts: 0,
      };
    }

    const reports = await tx.fontsUserReport.deleteMany({
      where: { comment_id: { in: commentIds } },
    });
    const alerts = await tx.fontsAlert.deleteMany({
      where: { comment_id: { in: commentIds } },
    });
    const comments = await tx.fontsComment.deleteMany({
      where: { comment_id: { in: commentIds } },
    });

    return {
      deletedCommentIds: commentIds,
      deletedComments: comments.count,
      deletedReports: reports.count,
      deletedAlerts: alerts.count,
    };
  }, { timeout: 15000 });
}

/**
 * 부적절한 닉네임 신고가 기준 이상인 유저의 닉네임 변경
 * - 유저 번호를 붙여 이름이 서로 겹치지 않도록 함
 */
async function renameReportedNicknames() {
  const users = await prisma.fontsUser.findMany({
    where: { nickname_reported: { gte: REPORT_THRESHOLD } },
    select: { user_no: true },
  });

  if (users.length === 0) return { reportedNickname: 0 };

  const updated = await prisma.$transaction(
    users.map((user) =>
      prisma.fontsUser.updateMany({
        // 조회 이후 다른 요청으로 이미 처리된 경우는 건너뜀
        where: {
          user_no: user.user_no,
          nickname_reported: { gte: REPORT_THRESHOLD },
        },
        data: {
          user_name: `부적절한 닉네임 ${user.user_no}`,
          nickname_reported: 0,
        },
      }),
    ),
  );

  return {
    reportedNickname: updated.reduce((sum, res) => sum + res.count, 0),
  };
}

/**
 * 선동적인 발언 / 욕설 / 기타 신고 중 하나라도 기준 이상인 댓글 숨김
 * - 이미 숨김 처리된 댓글은 제외 (그날 새로 처리된 수만 집계)
 */
async function hideReportedComments() {
  const hidden = await prisma.fontsComment.updateMany({
    where: {
      is_deleted_by_reports: false,
      OR: [
        { reported_politics: { gte: REPORT_THRESHOLD } },
        { reported_swearing: { gte: REPORT_THRESHOLD } },
        { reported_etc: { gte: REPORT_THRESHOLD } },
      ],
    },
    data: { is_deleted_by_reports: true },
  });

  return { reportedComments: hidden.count };
}

/**
 * 가입(또는 재가입) 후 7일 동안 이메일 인증을 하지 않은 일반 회원 삭제
 * - updated_at 기준: 재가입하면 기간이 새로 시작됨
 * - 활동 데이터가 있는 계정은 제외 (관리자가 인증 해제한 기존 회원 보호)
 */
async function deleteUnverifiedUsers(sevenDaysAgo: Date) {
  const deleted = await prisma.fontsUser.deleteMany({
    where: {
      auth: "credentials",
      user_email_confirm: false,
      updated_at: { lt: sevenDaysAgo },
      liked_fonts: { none: {} },
      comments: { none: {} },
      reports: { none: {} },
      alerts: { none: {} },
    },
  });

  return { deletedUnverifiedUsers: deleted.count };
}
