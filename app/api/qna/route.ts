import { NextRequest, NextResponse } from 'next/server';
import { desc, eq } from 'drizzle-orm';
import { db } from '@/src/db';
import { qnaPosts } from '@/src/db/schema';
import { hashPin } from '@/src/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const targetMbti = searchParams.get('targetMbti')?.toUpperCase();

    const query = db
      .select({
        id: qnaPosts.id,
        title: qnaPosts.title,
        content: qnaPosts.content,
        authorMbti: qnaPosts.authorMbti,
        targetMbti: qnaPosts.targetMbti,
        nickname: qnaPosts.nickname,
        likes: qnaPosts.likes,
        createdAt: qnaPosts.createdAt,
      })
      .from(qnaPosts);

    const rows =
      targetMbti && targetMbti !== 'ALL'
        ? await query.where(eq(qnaPosts.targetMbti, targetMbti)).orderBy(desc(qnaPosts.createdAt))
        : await query.orderBy(desc(qnaPosts.createdAt));

    return NextResponse.json({ posts: rows });
  } catch (err) {
    console.error('GET /api/qna error:', err);
    return NextResponse.json({ error: 'Q&A 목록 조회 실패' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const title = String(body.title ?? '').trim();
    const content = String(body.content ?? '').trim();
    const authorMbti = String(body.authorMbti ?? '').toUpperCase();
    const targetMbti = String(body.targetMbti ?? '').toUpperCase();
    const nickname = String(body.nickname ?? '').trim();
    const password = String(body.password ?? '').trim();

    if (!title || !content || !authorMbti || !targetMbti || !nickname || password.length !== 4) {
      return NextResponse.json(
        { error: '제목, 본문, MBTI, 닉네임, 4자리 비밀번호를 모두 입력해 주세요.' },
        { status: 400 }
      );
    }

    const [inserted] = await db
      .insert(qnaPosts)
      .values({
        title,
        content,
        authorMbti,
        targetMbti,
        nickname,
        passwordHash: hashPin(password),
      })
      .returning({
        id: qnaPosts.id,
        title: qnaPosts.title,
        content: qnaPosts.content,
        authorMbti: qnaPosts.authorMbti,
        targetMbti: qnaPosts.targetMbti,
        nickname: qnaPosts.nickname,
        likes: qnaPosts.likes,
        createdAt: qnaPosts.createdAt,
      });

    return NextResponse.json({ post: inserted }, { status: 201 });
  } catch (err) {
    console.error('POST /api/qna error:', err);
    return NextResponse.json({ error: 'Q&A 등록 실패' }, { status: 500 });
  }
}
