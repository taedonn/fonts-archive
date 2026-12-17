import { requireAdmin } from "@/libs/auth";
import prisma from "@/libs/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const {
      id,
      name,
      lang,
      date,
      font_family,
      font_type,
      font_weight,
      source,
      source_link,
      download_link,
      cdn_css,
      cdn_link,
      cdn_import,
      cdn_font_face,
      cdn_url,
      license,
      license_text,
      show_type,
    } = body;

    await prisma.fonts.update({
      where: { code: Number(id) },
      data: {
        name: name,
        lang: lang,
        date: date,
        font_family: font_family,
        font_type: font_type,
        font_weight: font_weight,
        source: source,
        source_link: source_link,
        github_link: download_link,
        cdn_css: cdn_css,
        cdn_link: cdn_link,
        cdn_import: cdn_import,
        cdn_font_face: cdn_font_face,
        cdn_url: cdn_url,
        license_print: license[0],
        license_web: license[1],
        license_video: license[2],
        license_package: license[3],
        license_embed: license[4],
        license_bici: license[5],
        license_ofl: license[6],
        license_purpose: license[7],
        license_source: license[8],
        license: license_text,
        show_type: show_type
      }
    });

    return NextResponse.json({
      ok: true,
      msg: "폰트 수정에 성공했습니다.",
    }, { status: 200 });
  } catch (err) {
    console.error("폰트 수정에 실패했습니다.", err);

    return NextResponse.json({
      ok: false,
      msg: "폰트 수정에 실패했습니다.",
    }, { status: 500 });
  }
}