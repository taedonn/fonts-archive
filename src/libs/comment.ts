import type { Prisma } from "@/generated/prisma/client";

/**
 * 공개 응답에서 제외할 댓글 필드 (작성자 이메일)
 */
export const PUBLIC_COMMENT_OMIT = { user_email: true } as const;

/**
 * 공개 응답에 포함할 신고 필드 (신고 여부 판단용)
 */
export const PUBLIC_REPORT_SELECT = {
  report_id: true,
  comment_id: true,
  reported_user_id: true,
} as const;

/**
 * 공개 응답에 포함할 좋아요 필드 (좋아요 여부/개수 판단용)
 */
export const PUBLIC_LIKED_SELECT = {
  font_id: true,
  user_id: true,
} as const;

/**
 * 댓글 정렬 순서
 */
export const COMMENT_ORDER_BY: Prisma.fontsCommentOrderByWithRelationInput[] = [
  { bundle_id: "desc" },
  { bundle_order: "asc" },
  { comment_id: "desc" },
];

/**
 * 폰트의 공개 댓글 목록 조회
 */
export const findPublicComments = (
  client: Prisma.TransactionClient,
  fontId: number,
) => {
  return client.fontsComment.findMany({
    where: {
      font_id: fontId,
      is_deleted: false,
    },
    orderBy: COMMENT_ORDER_BY,
    omit: PUBLIC_COMMENT_OMIT,
    include: { reports: { select: PUBLIC_REPORT_SELECT } },
  });
};

/**
 * 댓글 작성자 정보 (세션 유저 기준으로 DB에서 조회)
 */
export const findCommentAuthor = async (
  client: Prisma.TransactionClient,
  userNo: number,
) => {
  const user = await client.fontsUser.findUnique({
    select: {
      user_no: true,
      user_name: true,
      user_id: true,
      auth: true,
      profile_img: true,
      public_img: true,
      protected: true,
    },
    where: { user_no: userNo },
  });

  if (!user) return null;

  return {
    user_id: user.user_no,
    user_name: user.user_name,
    user_email: user.user_id,
    user_auth: user.auth,
    user_image: user.protected && user.auth !== "credentials"
      ? user.public_img
      : user.profile_img,
    user_privacy: user.protected,
  };
};

/**
 * 댓글 대상 폰트 조회 (공개된 폰트만)
 */
export const findCommentFont = (
  client: Prisma.TransactionClient,
  fontId: number,
) => {
  return client.fonts.findFirst({
    select: { code: true, name: true, font_family: true },
    where: { code: fontId, show_type: true },
  });
};
