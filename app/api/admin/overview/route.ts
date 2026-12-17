import { NextRequest, NextResponse } from 'next/server';
import { desc, sql } from 'drizzle-orm';
import { db } from '@/src/db';
import { comments, factVotes, loungePosts, qnaPosts } from '@/src/db/schema';
import { isAdminRequest } from '@/src/lib/adminAuth';

export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: '관리자 인증이 필요합니다.' }, { status: 401 });
  }

  try {
    const [qnaRows, loungeRows, commentRows, qnaCountRows, loungeCountRows, commentCountRows, voteCountRows] = await Promise.all([
      db
        .select({
          id: qnaPosts.id,
          title: qnaPosts.title,
          content: qnaPosts.content,
          nickname: qnaPosts.nickname,
          authorMbti: qnaPosts.authorMbti,
          targetMbti: qnaPosts.targetMbti,
          createdAt: qnaPosts.createdAt,
        })
        .from(qnaPosts)
        .orderBy(desc(qnaPosts.createdAt)),
      db
        .select({
          id: loungePosts.id,
          category: loungePosts.category,
          title: loungePosts.title,
          content: loungePosts.content,
          nickname: loungePosts.nickname,
          authorMbti: loungePosts.authorMbti,
          createdAt: loungePosts.createdAt,
        })
        .from(loungePosts)
        .orderBy(desc(loungePosts.createdAt)),
      db
        .select({
          id: comments.id,
          targetKind: comments.targetKind,
          targetId: comments.targetId,
          content: comments.content,
          nickname: comments.nickname,
          authorMbti: comments.authorMbti,
          createdAt: comments.createdAt,
        })
        .from(comments)
        .orderBy(desc(comments.createdAt)),
      db.select({ count: sql<number>`count(*)::int` }).from(qnaPosts),
      db.select({ count: sql<number>`count(*)::int` }).from(loungePosts),
      db.select({ count: sql<number>`count(*)::int` }).from(comments),
      db.select({ count: sql<number>`count(*)::int` }).from(factVotes),
    ]);

    const posts = [
      ...qnaRows.map((post) => ({ ...post, kind: 'qna' as const, category: 'Q&A' })),
      ...loungeRows.map((post) => ({ ...post, kind: 'lounge' as const, targetMbti: null })),
    ].sort((a, b) => new Date(String(b.createdAt)).getTime() - new Date(String(a.createdAt)).getTime());

    return NextResponse.json({
      posts,
      comments: commentRows,
      postCount: (qnaCountRows[0]?.count ?? 0) + (loungeCountRows[0]?.count ?? 0),
      commentCount: commentCountRows[0]?.count ?? 0,
      voteCount: voteCountRows[0]?.count ?? 0,
    });
  } catch (error) {
    console.error('GET /api/admin/overview error:', error);
    return NextResponse.json({ error: '운영 데이터를 불러오지 못했습니다.' }, { status: 500 });
  }
}
