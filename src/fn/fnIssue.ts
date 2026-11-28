import { countLimit } from "@/libs/constants";
import prisma from "@/libs/prisma";
import { IIssue } from "@/types/commTypes";

/**
 * 문의사항 수 조회
 * @param {string} search
 * @returns {Promise<number>}
 */
export async function FetchIssuesLength(search: string): Promise<number> {
  const issues = await prisma.fontsIssue.findMany({
    select: { issue_id: true },
    where: {
      OR: [
        {issue_title: { contains: search }},
        {issue_content: { contains: search }},
      ]
    },
  });
  const count = Number(issues.length) % countLimit > 0 ? Math.floor(Number(issues.length)/countLimit) + 1 : Math.floor(Number(issues.length)/countLimit);
  return count;
}

/**
 * 문의사항 목록 조회
 * @param {number} page
 * @param {string} filter
 * @param {string} search
 * @returns
 */
export async function FetchIssues(page: number, filter: string, search: string): Promise<IIssue[]> {
  const issues = await prisma.fontsIssue.findMany({
    where: {
      issue_type: filter === "all"
        ? { contains: "" }
        : filter,
      OR: [
        {issue_title: { contains: search }},
        {issue_content: { contains: search }},
      ]
    },
    orderBy: [{issue_closed: "asc"}, {issue_id: "desc"}],
    skip: (Number(page) - 1) * countLimit,
    take: countLimit,
  });
  return issues;
}

/**
 * 특정 문의사항 조회
 * @param {number} issueId
 * @returns {Promise<IIssue | null>}
 */
export async function FetchIssue(issueId: number): Promise<IIssue | null> {
  const issue = await prisma.fontsIssue.findUnique({
    where: { issue_id: Number(issueId) }
  });
  return issue;
}