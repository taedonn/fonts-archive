import prisma from '@/libs/prisma';
import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === "POST") {
    if (req.body.action === "add") {
      try {
        const { notice_type, notice_title, notice_content } = req.body;

        await prisma.fontsNotice.create({
          data: {
            notice_type: notice_type,
            notice_title: notice_title,
            notice_content: notice_content,
          }
        });

        return res.status(200).json({
          msg: "공지 추가 성공",
        });
      } catch (err) {
        return res.status(500).json({
          msg: "공지 추가 실패",
          err: err
        });
      }
    } else if (req.body.action === "edit") {
      try {
        const { id, show_type, created_date, updated_date, title, content } = req.body;

        await prisma.fontsNotice.update({
          where: { notice_id: Number(id) },
          data: {
            notice_show_type: show_type,
            notice_created_at: created_date,
            notice_updated_at: updated_date,
            notice_title: title,
            notice_content: content,
          }
        });

        return res.status(200).json({
          msg: "공지 수정 성공"
        });
      } catch (err) {
        return res.status(500).json({
          msg: "공지 수정 실패",
          err: err,
        });
      }
    }
  }
}