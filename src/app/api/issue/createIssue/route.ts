import prisma from "@/libs/prisma";
import commUtil from "@/utils/commUtil";
import { SMTPClient } from "emailjs";
import { after, NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      title,
      email,
      content,
      type,
      img_length,
      img_1,
      img_2,
      img_3,
      img_4,
      img_5,
      issue_closed_type,
    } = body;

    await prisma.fontsIssue.create({
      data: {
        issue_title: title,
        issue_email: email,
        issue_content: content,
        issue_type: type,
        issue_reply: "",
        issue_img_length: Number(img_length),
        issue_img_1: img_1,
        issue_img_2: img_2,
        issue_img_3: img_3,
        issue_img_4: img_4,
        issue_img_5: img_5,
        issue_closed_type: issue_closed_type,
      }
    });

    // 메일 본문에 넣을 사용자 입력값 (HTML 이스케이프)
    const safeTitle = commUtil.escapeHtml(title);
    const safeEmail = commUtil.escapeHtml(email);
    const safeContent = commUtil.escapeHtml(content);

    // 관리자 알림 메일은 응답 이후에 발송 (실패해도 문의 접수에는 영향 없음)
    after(async () => {
      try {
        await sendIssueMail({ title: safeTitle, email: safeEmail, content: safeContent, type });
      } catch (err) {
        console.error("문의 알림 메일 발송에 실패했습니다.", commUtil.toSafeErrorLog(err));
      }
    });

    return NextResponse.json({
      ok: true,
      msg: "문의사항 생성에 성공했습니다.",
    }, { status: 200 });
  } catch (err) {
    console.error("문의사항 생성에 실패했습니다.", err);

    return NextResponse.json({
      ok: false,
      msg: "문의사항 생성에 실패했습니다.",
    }, { status: 500 });
  }
}

/**
 * 관리자에게 문의 알림 메일 발송
 * - 전달되는 값은 이미 HTML 이스케이프된 상태여야 합니다.
 */
async function sendIssueMail({
  title,
  email,
  content,
  type,
}: {
  title: string;
  email: string;
  content: string;
  type: string;
}): Promise<void> {
  const client = new SMTPClient({
    user: process.env.EMAIL_ID,
    password: process.env.EMAIL_PASSWORD,
    host: 'smtp.daum.net',
    port: 465,
    ssl: true,
    // 메일 전달 후 서버 응답이 늦게 오면 기본 5초 제한 때문에 실패로 처리되므로 여유 있게 설정
    timeout: 30000,
  });

  await client.sendAsync({
      from: "폰트 아카이브 <taedonn@taedonn.com>",
      to: "taedonn@taedonn.com",
      subject: "[폰트 아카이브] 고객 문의 내용",
      text: "",
      attachment: [
        { data: `
          <div style="width: 100%; background-color: #FFF; font-size: 16px; font-weight: 400; line-height: 1.25; color: #000; font-family: 'Roboto', 'Noto Sans KR', '맑은고딕', Malgun Gothic, '돋움', Dotum, Helvetica, 'Apple SD Gothic Neo', Sans-serif;">
            <div style="width: 360px; max-width: 100%; margin: 0 auto; padding: 80px 28px; box-sizing: border-box;">
              <div style="width:100%; margin:0 auto;">
                <div style="display: table; height: 24px; margin: 0 auto;">
                  <span style="display: table-cell; vertical-align: middle;"><img style="height: 18px; margin-right: 8px;" src="https://fonts-archive.s3.ap-northeast-2.amazonaws.com/logo.png"/></span>
                  <span style="display: table-cell; font-size: 16px; font-weight: bold;">폰트 아카이브</div>
                </div>
                <h2 style="font-size: 20px; font-weight: 500; margin-top: 32px; text-align: center;">
                  고객 문의 내용
                </h2>
                <p style="text-align: center; margin: 40px 0;">
                  <img src="https://fonts-archive.s3.ap-northeast-2.amazonaws.com/3d_gun_sign.png" alt="아이콘" style="width: 140px;"/>
                </p>
                <p style="width: 100%; font-size: 14px; font-weight: bold; line-height: 2; margin: 0 auto;">
                  제목
                </p>
                <div style="width: 100%; padding: 16px 20px; box-sizing: border-box; margin: 0 auto; margin-top: 8px; box-sizing: border-box; font-size: 14px; background-color: #E9F0FE; border-radius: 6px;">
                  ${title}
                </div>
                <p style="width: 100%; font-size: 14px; font-weight: bold; line-height: 2; margin: 0 auto; margin-top: 40px;">
                  이메일
                </p>
                <div style="width: 100%; padding: 16px 20px; box-sizing: border-box; margin: 0 auto; margin-top: 8px; box-sizing: border-box; font-size: 14px; background-color: #E9F0FE; border-radius: 6px;">
                  ${email}
                </div>
                <p style="width: 100%; font-size: 14px; font-weight: bold; line-height: 2; margin: 0 auto; margin-top: 40px;">
                  문의 유형
                </p>
                <div style="width: 100%; padding: 16px 20px; box-sizing: border-box; margin: 0 auto; margin-top: 8px; box-sizing: border-box; font-size: 14px; background-color: #E9F0FE; border-radius: 6px;">
                  ${
                    type === "font"
                      ? "폰트 관련 제보"
                      : type === "bug"
                        ? "버그 관련 제보"
                        : "기타 문의 사항"
                  }
                </div>
                <p style="width: 100%; font-size: 14px; font-weight: bold; line-height: 2; margin: 0 auto; margin-top: 40px;">
                  문의 내용
                </p>
                <pre style="width: 100%; min-height: 120px; white-space: pre-wrap; word-break: break-all; padding: 16px 20px; box-sizing: border-box; margin: 0 auto; margin-top: 8px; box-sizing: border-box; font-size: 14px; background-color: #E9F0FE; border-radius: 6px; font-family: 'Roboto', 'Noto Sans KR', '맑은고딕', Malgun Gothic, '돋움', Dotum, Helvetica, 'Apple SD Gothic Neo', Sans-serif;">${content}</pre>
                <div style="width: 100%; height: 1px; background-color: #D2D4DC; margin: 0 auto; margin-top: 48px;"></div>
                <p style="width: 100%; font-size: 12px; font-weight: 400; line-height: 2.5; margin: 0 auto; margin-top: 28px; color: #5F6368;">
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
}