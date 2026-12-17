import { NextRequest, NextResponse } from 'next/server';
import { and, desc, eq, inArray, sql } from 'drizzle-orm';
import { db } from '@/src/db';
import { comments, loungePosts } from '@/src/db/schema';
import { hashPin } from '@/src/lib/auth';

const CATEGORIES = ['유형 토론', '연애·썸', '경험담', '잡담·밈'] as const;
const MBTI_TYPES = new Set([
  'INTJ', 'INTP', 'ENTJ', 'ENTP', 'INFJ', 'INFP', 'ENFJ', 'ENFP',
  'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ', 'ISTP', 'ISFP', 'ESTP', 'ESFP',
]);

const postFields = {
  id: loungePosts.id,
  category: loungePosts.category,
  title: loungePosts.title,
  content: loungePosts.content,
  authorMbti: loungePosts.authorMbti,
  nickname: loungePosts.nickname,
  likes: loungePosts.likes,
  createdAt: loungePosts.createdAt,
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category') ?? '전체';
    const sort = searchParams.get('sort') === 'popular' ? 'popular' : 'latest';

    if (category !== '전체' && !CATEGORIES.includes(category as (typeof CATEGORIES)[number])) {
      return NextResponse.json({ error: '유효하지 않은 게시판 분류입니다.' }, { status: 400 });
    }

    const order = sort === 'popular'
      ? [desc(loungePosts.likes), desc(loungePosts.createdAt)]
      : [desc(loungePosts.createdAt)];

    const rows = category === '전체'
      ? await db.select(postFields).from(loungePosts).orderBy(...order)
      : await db.select(postFields).from(loungePosts).where(eq(loungePosts.category, category)).orderBy(...order);

    const ids = rows.map((post) => String(post.id));
    const countRows = ids.length
      ? await db
          .select({ targetId: comments.targetId, count: sql<number>`count(*)::int` })
          .from(comments)
          .where(and(eq(comments.targetKind, 'lounge'), inArray(comments.targetId, ids)))
          .groupBy(comments.targetId)
      : [];
    const countByPost = new Map(countRows.map((row) => [row.targetId, row.count]));

    return NextResponse.json({
      posts: rows.map((post) => ({
        ...post,
        commentCount: countByPost.get(String(post.id)) ?? 0,
      })),
    });
  } catch (error) {
    console.error('GET /api/lounge error:', error);
    return NextResponse.json({ error: '라운지 게시글을 불러오지 못했습니다.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: '요청을 읽을 수 없습니다.' }, { status: 400 });
  }

  if (!body || typeof body !== 'object') {
    return NextResponse.json({ error: '게시글 정보를 확인해 주세요.' }, { status: 400 });
  }

  const data = body as Record<string, unknown>;
  const category = typeof data.category === 'string' ? data.category : '';
  const title = typeof data.title === 'string' ? data.title.trim() : '';
  const content = typeof data.content === 'string' ? data.content.trim() : '';
  const nickname = typeof data.nickname === 'string' ? data.nickname.trim() : '';
  const password = typeof data.password === 'string' ? data.password : '';
  const rawMbti = typeof data.authorMbti === 'string' ? data.authorMbti.toUpperCase() : '';
  const authorMbti = rawMbti || null;

  if (!CATEGORIES.includes(category as (typeof CATEGORIES)[number])) {
    return NextResponse.json({ error: '게시판 분류를 선택해 주세요.' }, { status: 400 });
  }
  if (!title || title.length > 100 || !content || content.length > 4000) {
    return NextResponse.json({ error: '제목은 1~100자, 본문은 1~4,000자로 입력해 주세요.' }, { status: 400 });
  }
  if (!nickname || nickname.length > 12 || !/^\d{4}$/.test(password)) {
    return NextResponse.json({ error: '닉네임과 삭제용 4자리 숫자 비밀번호를 입력해 주세요.' }, { status: 400 });
  }
  if (authorMbti && !MBTI_TYPES.has(authorMbti)) {
    return NextResponse.json({ error: '유효한 MBTI를 선택해 주세요.' }, { status: 400 });
  }

  try {
    const [post] = await db
      .insert(loungePosts)
      .values({ category, title, content, authorMbti, nickname, passwordHash: hashPin(password) })
      .returning(postFields);

    return NextResponse.json({ post: { ...post, commentCount: 0 } }, { status: 201 });
  } catch (error) {
    console.error('POST /api/lounge error:', error);
    return NextResponse.json({ error: '게시글 등록에 실패했습니다.' }, { status: 500 });
  }
}
