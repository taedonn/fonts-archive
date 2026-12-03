import prisma from "@/libs/prisma";
import type { MetadataRoute } from "next";

const BASE_URL = "https://fonts.taedonn.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await prisma.fonts.findMany({
    select: { font_family: true },
    where: { show_type: true }
  });

  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE_URL, priority: 1 },
    { url: `${BASE_URL}/notices`, priority: 0.8 },
    { url: `${BASE_URL}/issue`, priority: 0.7 },
    { url: `${BASE_URL}/user/login`, priority: 0.3 },
    { url: `${BASE_URL}/user/terms`, priority: 0.3 },
    { url: `${BASE_URL}/user/privacy`, priority: 0.3 },
    { url: `${BASE_URL}/user/findpw`, priority: 0.3 },
    { url: `${BASE_URL}/user/register`, priority: 0.5 },
  ];

  const dynamicPages: MetadataRoute.Sitemap = posts.map((font) => ({
    url: `${BASE_URL}/post/${encodeURIComponent(font.font_family)}`,
    priority: 0.8,
  }));

  return [...staticPages, ...dynamicPages];
}