import type { Prisma } from '@/generated/prisma/client';
import { getSessionUser } from '@/libs/auth';
import { PUBLIC_LIKED_SELECT } from '@/libs/comment';
import prisma from '@/libs/prisma';
import { NextRequest, NextResponse } from "next/server";

const LIMIT = 20;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, license, searchword, filter, lang: defaultLang, type: defaultType, sort: defaultSort } = body;

    // 커서 페이지네이션
    const cursor =
      id !== undefined && id !== null && id !== ""
        ? Number(id)
        : undefined;
    if (cursor !== undefined && (!Number.isSafeInteger(cursor) || cursor <= 0)) {
      return NextResponse.json({
        ok: false,
        msg: '잘못된 페이지 커서입니다.'
      }, { status: 400 });
    }
    
    // 언어 필터
    const langMap: Record<string, string> = {
      kr: "KR",
      en: "EN",
    };
    const lang = langMap[defaultLang];

    // 폰트 타입 필터
    const typeMap: Record<string, string> = {
      'sans-serif': 'Sans Serif',
      serif: 'Serif',
      'hand-writing': 'Hand Writing',
      display: 'Display',
      pixel: 'Pixel'
    };
    const fontType = typeMap[defaultType];

    // 정렬 조건 필터
    const sortMap: Record<string, Prisma.fontsOrderByWithRelationInput[]> = {
      like: [
        { like: 'desc' },
        { name: 'asc' },
        { code: 'asc' }
      ],
      view: [
        { view: 'desc' },
        { name: 'asc' },
        { code: 'asc' }
      ],
      date: [
        { code: 'desc' }
      ]
    };
    const orderBy: Prisma.fontsOrderByWithRelationInput[] = sortMap[defaultSort] ?? [
      { lang: 'desc' },
      { name: 'asc' },
      { code: 'asc' }
    ];

    // 라이센스 필터
    const licenseMap: Record<string, Prisma.fontsWhereInput> = {
      print: { license_print: 'Y' },
      web: { license_web: 'Y' },
      video: { license_video: 'Y' },
      package: { license_package: 'Y' },
      embed: { license_embed: 'Y' },
      bici: { license_bici: 'Y' },
      ofl: { license_ofl: 'Y' }
    };
    const licenseCondition = licenseMap[license];

    // 검색 조건 필터
    const searchCondition = searchword ? {
      OR: [
        { name: { contains: String(searchword) } },
        { source: { contains: String(searchword) } },
        { font_family: { contains: String(searchword) } }
      ]
    } : {};

    // 좋아요 필터
    const isLikedFilter = filter === 'liked';
    // 좋아요 필터는 세션 유저 기준
    const userId = isLikedFilter ? (await getSessionUser())?.id : undefined;

    if (isLikedFilter && !userId) {
      return NextResponse.json({
        ok: false,
        msg: '좋아요 필터는 로그인이 필요합니다.'
      }, { status: 401 });
    }

    // Prisma 조회 조건
    const where: Prisma.fontsWhereInput = {
      show_type: true,
      ...(licenseCondition && licenseCondition),
      ...(lang && { lang }),
      ...(fontType && { font_type: fontType }),
      ...searchCondition,
      ...(isLikedFilter && {
        liked_user: {
          some: { user_id: userId }
        }
      })
    };

    // 폰트 조회
    const fonts = await prisma.fonts.findMany({
      where,
      include: { liked_user: { select: PUBLIC_LIKED_SELECT } },
      orderBy,
      take: LIMIT + 1,
      ...(cursor !== undefined && {
        skip: 1,
        cursor: { code: cursor }
      })
    });

    // 다음 페이지 여부 확인
    const hasNextPage = fonts.length > LIMIT;
    const resultFonts = hasNextPage
      ? fonts.slice(0, LIMIT)
      : fonts;
    const nextId = hasNextPage
      ? resultFonts[resultFonts.length - 1].code
      : undefined;

    return NextResponse.json({
      ok: true,
      msg: "폰트 목록 조회에 성공했습니다.",
      fonts: resultFonts,
      nextId: nextId,
      sort: orderBy
    }, { status: 200 });
  } catch (err) {
    console.error("폰트 목록 조회에 실패했습니다.", err);

    return NextResponse.json({
      ok: false,
      msg: "폰트 목록 조회에 실패했습니다.",
      fonts: [],
      nextId: null,
      sort: null,
    }, { status: 500 });
  }
}