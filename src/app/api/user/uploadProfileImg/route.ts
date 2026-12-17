import { badRequest, requireUser } from "@/libs/auth";
import imageUtil from "@/utils/imageUtil";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const { img_type, file_type } = body;

    const ext = imageUtil.toImageExt(img_type);
    if (!ext || !imageUtil.isImageContentType(file_type)) {
      return badRequest("지원하지 않는 이미지 형식입니다.");
    }

    const s3 = new S3Client({
      credentials: {
        accessKeyId: process.env.MY_AWS_ACCESS_KEY as string,
        secretAccessKey: process.env.MY_AWS_SECRET_KEY as string,
      },
      region: process.env.MY_AWS_S3_REGION as string,
      // presigned URL에 빈 파일 기준 체크섬(x-amz-checksum-crc32)이 서명되어 실제 업로드가 실패하지 않도록
      // 필요한 경우에만 체크섬 계산 (SDK v3.729 이후 기본값 변경)
      requestChecksumCalculation: "WHEN_REQUIRED",
    });
    const s3Bucket = process.env.MY_AWS_S3_BUCKET as string;

    // 업로드 경로는 세션 유저 기준으로 서버에서 생성
    const putParams = {
      Bucket: s3Bucket,
      Key: imageUtil.getProfileImgKeyPrefix(auth.user.id) + ext,
      ContentType: file_type,
    }
    // getSignedUrl의 PutObjectCommand로 이미지를 업로드할 URL 경로 받기
    const url = await getSignedUrl(s3, new PutObjectCommand(putParams), { expiresIn: 600 });

    return NextResponse.json({
      ok: true,
      msg: "이미지 업로드 URL 추출에 성공했습니다.",
      url: url,
    }, { status: 200 });
  } catch (err) {
    console.error("이미지 업로드 URL 추출에 실패했습니다.", err);

    return NextResponse.json({
      ok: false,
      msg: "이미지 업로드 URL 추출에 실패했습니다.",
    }, { status: 500 });
  }
}
