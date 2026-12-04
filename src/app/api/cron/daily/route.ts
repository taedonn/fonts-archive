import prisma from "@/libs/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const now = new Date();

    // 7일 이전에 삭제된 댓글 기준일
    const sevenDaysAgo = new Date(
      now.getTime() - 7 * 24 * 60 * 60 * 1000
    );

    const result = await prisma.$transaction(async (tx) => {
      /**
       * 댓글 삭제
       */
      // 1. 삭제된 지 7일이 지난 댓글 ID만 조회
      const expiredComments = await tx.fontsComment.findMany({
        where: {
          is_deleted: true,
          deleted_at: { lt: sevenDaysAgo }
        },
        select: { comment_id: true }
      });
      const commentIds = expiredComments.map((comment) => comment.comment_id);

      // 2. 삭제 대상 댓글이 있을 경우 관련 데이터 삭제
      let deletedReports = 0;
      let deletedAlerts = 0;
      let deletedComments = 0;

      if (commentIds.length > 0) {
        // 댓글 신고 삭제
        const reports = await tx.fontsUserReport.deleteMany({
          where: {
            comment_id: { in: commentIds }
          }
        });
        deletedReports = reports.count;

        // 댓글 알림 삭제
        const alerts = await tx.fontsAlert.deleteMany({
          where: {
            comment_id: { in: commentIds }
          }
        });
        deletedAlerts = alerts.count;

        // 댓글 삭제
        const comments = await tx.fontsComment.deleteMany({
          where: {
            comment_id: { in: commentIds }
          }
        });
        deletedComments = comments.count;
      }

      /**
       * 신고 처리
       */
      // 1. 부적절한 닉네임 신고가 10개 이상일 경우
      const reportedNickname = await tx.fontsUser.updateMany({
        where: {
          nickname_reported: { gte: 10 }
        },
        data: {
          user_name: `부적절한 닉네임 ${Math.floor(Math.random() * 100) + 1}`,
          nickname_reported: 0
        }
      });

      // 2. 선동적인 발언 신고가 10개 이상일 경우
      const reportedPolitics = await tx.fontsComment.updateMany({
        where: {
          reported_politics: { gte: 10 }
        },
        data: {
          is_deleted_by_reports: true
        }
      });

      // 3. 욕설 신고가 10개 이상일 경우
      const reportedSwearing = await tx.fontsComment.updateMany({
        where: {
          reported_swearing: { gte: 10 }
        },
        data: {
          is_deleted_by_reports: true
        }
      });

      // 4. 기타 신고가 10개 이상일 경우
      const reportedEtc = await tx.fontsComment.updateMany({
        where: {
          reported_etc: { gte: 10 }
        },
        data: {
          is_deleted_by_reports: true
        }
      });

      return {
        deletedCommentIds: commentIds,
        deletedComments,
        deletedReports,
        deletedAlerts,
        reportedNickname: reportedNickname.count,
        reportedPolitics: reportedPolitics.count,
        reportedSwearing: reportedSwearing.count,
        reportedEtc: reportedEtc.count
      };
    });
    
    return NextResponse.json({
      msg: "Cron job 수행을 정상적으로 마쳤습니다.",
      ...result,
    }, { status: 200 });
  } catch (err) {
    return NextResponse.json({
      msg: "Cron job 수행을 정상적으로 마치지 못했습니다.",
      err: err instanceof Error ? err.message : String(err)
    }, { status: 500 });
  }
}