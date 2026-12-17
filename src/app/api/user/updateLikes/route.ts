import { getUserAccount, requireUser } from "@/libs/auth";
import prisma from "@/libs/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const { code } = body;

    const fontId = Number(code);
    const userId = auth.user.id;

    // 필수값 검증
    if (
      !Number.isInteger(fontId) ||
      !Number.isInteger(userId) ||
      fontId < 0 ||
      userId < 0
    ) {
      return NextResponse.json({
        ok: false,
        msg: "잘못된 요청입니다.",
        liked: false,
      }, { status: 400 });
    }

    const account = await getUserAccount(userId);

    const result = await prisma.$transaction(async (tx) => {
      // 기준 좋아요 조회
      const existingLike = await tx.fontsLiked.findUnique({
        where: {
          font_id_user_id: {
            font_id: fontId,
            user_id: userId
          }
        }
      });

      let isLiked: boolean;

      if (existingLike) {
        // 이미 좋아요한 경우 -> 좋아요 취소
        await tx.fontsLiked.delete({
          where: {
            font_id_user_id: {
              font_id: fontId,
              user_id: userId,
            },
          },
        });
        isLiked = false;
      } else {
        // 좋아요하지 않은 경우 -> 좋아요 추가
        await tx.fontsLiked.create({
          data: {
            font_id: fontId,
            user_id: userId,
            user_email: account?.user_id ?? "",
            user_auth: account?.auth ?? "",
          },
        });
        isLiked = true;
      }

      // 실제 좋아요 개수 조회
      const likeCount = await tx.fontsLiked.count({
        where: {
          font_id: fontId,
        },
      });

      // fonts 테이블 좋아요 수 동기화
      await tx.fonts.update({
        where: {
          code: fontId,
        },
        data: {
          like: likeCount,
        },
      });

      return {
        like: isLiked,
        num: likeCount,
      };
    });

    return NextResponse.json({
      ok: true,
      msg: result.like
        ? "좋아요 추가에 성공했습니다."
        : "좋아요 취소에 성공했습니다.",
      num: result.num,
      like: result.like,
    }, { status: 200 });
  } catch (err) {
    console.error("좋아요 업데이트에 실패했습니다.", err);

    return NextResponse.json({
      ok: false,
      msg: "좋아요 업데이트에 실패했습니다.",
      like: false,
    }, { status: 500 });
  }
}