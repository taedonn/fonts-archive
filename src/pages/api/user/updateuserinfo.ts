import prisma from '@/libs/prisma';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import type { NextApiRequest, NextApiResponse } from 'next';
  
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    const s3 = new S3Client({
        credentials: {
            accessKeyId: process.env.MY_AWS_ACCESS_KEY as string,
            secretAccessKey: process.env.MY_AWS_SECRET_KEY as string,
        },
        region: process.env.MY_AWS_S3_REGION as string,
    });
    const s3Bucket = process.env.MY_AWS_S3_BUCKET;
    const fileName = req.body.file_name;
    const fileType = req.body.file_type;
    
    if (req.method === "POST") {
        if (req.body.action === "update-privacy") {
            try {
                const { user_no, img, privacy } = req.body;

                await prisma.fontsUser.update({
                    where: { user_no: user_no },
                    data: {
                        protected: privacy,
                        comments: {
                            updateMany: {
                                where: { user_id: user_no },
                                data: {
                                    user_privacy: privacy,
                                    user_image: img,
                                }
                            }
                        },
                        alerts: {
                            updateMany: {
                                where: { user_no: user_no },
                                data: { sender_img: img }
                            }
                        }
                    },
                    include: {
                        comments: true,
                        alerts: true,
                    },
                });

                return res.status(200).json({
                    msg: "사생활 보호 업데이트 성공",
                    isUpdated: true,
                });
            } catch (err) {
                return res.status(500).json({
                    msg: "사생활 보호 업데이트 실패",
                    err: err,
                });
            }
        } else if (req.body.action === "change-name") {
            try {
                const { user_no, name } = req.body;

                await prisma.fontsUser.update({
                    where: { user_no: user_no },
                    data: {
                        user_name: name,
                        comments: {
                            updateMany: {
                                where: { user_id: user_no },
                                data: { user_name: name }
                            }
                        },
                        alerts: {
                            updateMany: {
                                where: { user_no: user_no },
                                data: { sender_name: name }
                            }
                        }
                    },
                    include: {
                        comments: true,
                        alerts: true,
                    },
                });

                return res.status(200).json({
                    msg: "이름 변경 성공"
                });
            } catch (err) {
                return res.status(500).json({
                    msg: "이름 변경 실패",
                    err: err,
                })
            }
        } else if (req.body.action === "delete-profile-img") {
            try {
                const { user_no } = req.body;
                const randomProfileImg = "/fonts-archive-base-profile-img-" + (Math.floor(Math.random() * 6) + 1) + ".svg";

                await prisma.fontsUser.update({
                    where: { user_no: user_no },
                    data: {
                        profile_img: randomProfileImg,
                        comments: {
                            updateMany: {
                                where: { user_id: user_no },
                                data: { user_image: randomProfileImg }
                            }
                        },
                        alerts: {
                            updateMany: {
                                where: { user_no: user_no },
                                data: { sender_img: randomProfileImg }
                            }
                        }
                    },
                    include: {
                        comments: true,
                        alerts: true,
                    },
                });

                return res.status(200).json({
                    msg: "이미지 삭제 성공",
                    img: randomProfileImg,
                });
            } catch (err) {
                return res.status(500).json({
                    msg: "이미지 삭제 실패",
                    err: err,
                });
            }
        } else if (req.body.action === "change-img") {
            try {
                // s3 업로드를 위한 변수
                const putParams = {
                    Bucket: s3Bucket,
                    Key: fileName,
                    ContentType: fileType,
                }

                // s3 업로드
                const url = await getSignedUrl(s3, new PutObjectCommand(putParams), { expiresIn: 3600 });

                return res.status(200).json({
                    msg: "S3 이미지 업로드 성공",
                    url: url,
                });
            } catch (err) {
                return res.status(500).json({
                    msg: "S3 이미지 업로드 실패",
                    err: err,
                });
            }
        } else if (req.body.action === "upload-img-on-prisma") {
            try {
                // prisma 업로드를 위한 변수
                const { user_no, img_type } = req.body;
                const url = `https://fonts-archive.s3.ap-northeast-2.amazonaws.com/fonts-archive-user-${user_no}-profile-img.${img_type}`;
                
                await prisma.fontsUser.update({
                    where: { user_no: user_no },
                    data: {
                        profile_img: url,
                        comments: {
                            updateMany: {
                                where: { user_id: user_no },
                                data: { user_image: url },
                            }
                        },
                        alerts: {
                            updateMany: {
                                where: { user_no: user_no },
                                data: { sender_img: url }
                            }
                        }
                    },
                    include: {
                        comments: true,
                        alerts: true,
                    },
                });

                return res.status(200).json({
                    msg: "S3 이미지 업로드 성공",
                    url: url,
                });
            } catch (err) {
                return res.status(500).json({
                    msg: "S3 이미지 업로드 실패",
                    err: err,
                });
            }
        }
    }
}