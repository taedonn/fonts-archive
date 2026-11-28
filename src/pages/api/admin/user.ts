import prisma from '@/libs/prisma';
import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    if (req.body.action === "save-user-info") {
      try {
        const {
          user_no,
          user_name,
          user_pw,
          user_email_confirm,
          user_email_token,
          profile_img,
          nickname_reported,
        } = req.body;

        await prisma.fontsUser.update({
          where: { user_no: Number(user_no) },
          data: {
            profile_img: profile_img,
            user_name: user_name,
            nickname_reported: Number(nickname_reported),
            user_pw: user_pw,
            user_email_confirm: user_email_confirm,
            user_email_token: user_email_token,
          }
        })

        return res.status(200).json({
          msg: "유저 정보 수정 성공"
        });
      } catch (err) {
        return res.status(500).json({
          msg: "유저 정보 수정 실패",
          err: err
        });
      }
    }
  }
}