import prisma from "@/libs/prisma";
import commUtil from "@/utils/commUtil";
import { SMTPClient } from "emailjs";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email_token } = body;

    if (typeof email_token !== "string" || email_token === "") {
      return NextResponse.json({
        ok: false,
        msg: "잘못된 요청입니다.",
        email_token: null,
      }, { status: 400 });
    }

    // 받는 사람과 이름은 클라이언트 값이 아니라 DB의 미인증 계정 정보를 사용
    const user = await prisma.fontsUser.findFirst({
      select: {
        user_id: true,
        user_name: true,
        user_email_token: true,
      },
      where: {
        user_email_token: email_token,
        user_email_confirm: false,
        auth: "credentials",
      },
    });

    if (!user) {
      return NextResponse.json({
        ok: false,
        msg: "인증 대기 중인 계정을 찾을 수 없습니다.",
        email_token: null,
      }, { status: 404 });
    }

    // 링크에 들어가는 토큰 (URL 인코딩 후 HTML 이스케이프)
    const safeToken = commUtil.escapeHtml(
      encodeURIComponent(user.user_email_token),
    );

    // transporter 설정
    const client = new SMTPClient({
      user: process.env.EMAIL_ID,
      password: process.env.EMAIL_PASSWORD,
      host: 'smtp.daum.net',
      port: 465,
      ssl: true,
      // 메일 전달 후 서버 응답이 늦게 오면 기본 5초 제한 때문에 실패로 처리되므로 여유 있게 설정
      timeout: 30000,
    });

    // transporter에 정의된 계정 정보를 사용해 이메일 전송
    await client.sendAsync({
      from: "폰트 아카이브 <taedonn@taedonn.com>",
      to: user.user_id,
      subject: "[폰트 아카이브] 회원가입 인증 메일",
      text: "",
      attachment: [
        { data: `
          <div style="width:100%; background-color: #FFF; font-size: 16px; font-weight: 400; line-height: 1.25; color: #000; font-family: 'Roboto', 'Noto Sans KR', '맑은고딕', Malgun Gothic, '돋움', Dotum, Helvetica, 'Apple SD Gothic Neo', Sans-serif;">
            <div style="width: 360px; max-width: 100%; margin: 0 auto; padding: 80px 28px; box-sizing: border-box;">
              <div style="margin: 0 auto;">
                <div style="display: table; height: 24px; margin: 0 auto;">
                  <span style="display: table-cell; vertical-align: middle;"><img style="height: 18px; margin-right: 8px;" src="https://fonts-archive.s3.ap-northeast-2.amazonaws.com/logo.png"/></span>
                  <span style="display: table-cell; font-size: 16px; font-weight: bold;">폰트 아카이브</div>
                </div>
                <h2 style="font-size:20px; font-weight:500; text-align: center; color: #3A3A3A; margin-top:32px;">
                  회원가입 <span style="color: #000; font-weight: 700;">인증 메일</span>입니다.
                </h2>
                <div style="text-align: center; margin: 40px 0;">
                  <img src="https://fonts-archive.s3.ap-northeast-2.amazonaws.com/3d_high_five.png" alt="메일 아이콘" style="width: 160px;"/>
                </div>
                <div style="width: 100%; font-size: 14px; text-align: center; line-height: 1.8; color: #3A3A3A;">
                  안녕하세요 <span style="font-weight: bold; color: #000;">${commUtil.escapeHtml(user.user_name)}</span>님, <br/>
                  아래 버튼을 클릭해서 회원가입을 완료해 주세요.
                </div>
                <a style="width: 100%; display: block; padding: 16px 20px; box-sizing: border-box; margin: 0 auto; margin-top: 20px; box-sizing: border-box; background-color: #1B73E7; font-size: 14px; font-weight: bold; text-align: center; color: #FFF; text-decoration: none; border-radius: 6px;" href="https://fonts.taedonn.com/confirm?token=${safeToken}">
                  회원가입 완료하기
                </a>
                <div style="width: 100%; height: 1px; background-color: #D2D4DC; margin: 0 auto; margin-top: 48px;"></div>
                <div style="width: 100%; font-size: 12px; font-weight: 400; line-height: 2.5; color: #5F6368; margin: 0 auto; margin-top: 28px;">
                  버튼이 클릭되지 않을 시, <br/>
                  아래 링크를 복사해서 <span style="font-weight: 700;">주소창에 입력</span>해 주세요. <br/>
                  <a style="color: #067DF7;" href="https://fonts.taedonn.com/confirm?token=${safeToken}">https://fonts.taedonn.com/confirm?token=${safeToken}</a>
                  <div style="width: 20px; height: 2px; background-color: #D2D4DC; margin: 20px 0;"></div>
                </div>
                <p style="width: 100%; font-size: 12px; font-weight: 400; line-height: 2.5; color: #5F6368;">
                  <a style="color: #067DF7;" target="_blank" href="https://fonts.taedonn.com">홈페이지</a> · 
                  <a style="color: #067DF7;" target="_blank" href="https://fonts.taedonn.com/terms">서비스 이용약관</a> · 
                  <a style="color: #067DF7;" target="_blank" href="https://fonts.taedonn.com/privacy">개인정보 처리방침</a>
                  <br/>© 2023 - ${new Date().getFullYear()} 태돈, all rights reserved.
                </p>
              </div>
            </div>
          </div>
        `, alternative: true }
      ]
    });

    return NextResponse.json({
      ok: true,
      msg: "인증 메일 발송에 성공했습니다.",
      email_token: user.user_email_token,
    }, { status: 200 });
  } catch (err) {
    console.error("인증 메일 발송에 실패했습니다.", commUtil.toSafeErrorLog(err));

    return NextResponse.json({
      ok: false,
      msg: "인증 메일 발송에 실패했습니다.",
      email_token: null,
    }, { status: 500 });
  }
}