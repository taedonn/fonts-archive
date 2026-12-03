import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const s3 = new S3Client({
    credentials: {
      accessKeyId: process.env.MY_AWS_ACCESS_KEY as string,
      secretAccessKey: process.env.MY_AWS_SECRET_KEY as string,
    },
    region: process.env.MY_AWS_S3_REGION as string,
  });
  const s3Bucket = process.env.MY_AWS_S3_ISSUE_BUCKET as string;
      
  try {
    const body = await request.json();
    const { file_name, file_type } = body;

    const putParams = {
      Bucket: s3Bucket,
      Key: file_name,
      ContentType: file_type,
    }
    // getSignedUrl의 PutObjectCommand로 이미지를 업로드할 URL 경로 받기
    const url = await getSignedUrl(s3, new PutObjectCommand(putParams), {expiresIn: 3600});

    return NextResponse.json({
      ok: true,
      msg: "이미지 업로드 URL 추출에 성공했습니다.",
      url: url,
    }, { status: 200 });
  } catch (err) {
    return NextResponse.json({
      ok: false,
      msg: "이미지 업로드 URL 추출에 실패했습니다.",
      err: err,
    }, { status: 500 });
  }
}