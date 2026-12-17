import { NextRequest, NextResponse } from 'next/server';
import { and, desc, eq, sql } from 'drizzle-orm';
import { db } from '@/src/db';
import { comments } from '@/src/db/schema';
import { hashPin, verifyPin } from '@/src/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const targetKind = searchParams.get('targetKind') ?? 'mbti';
    const targetId = searchParams.get('targetId');

    const whereClause = targetId
      ? and(eq(comments.targetKind, targetKind), eq(comments.targetId, targetId))
      : eq(comments.targetKind, targetKind);

    const rows = await db
      .select({
        id: comments.id,
        targetKind: comments.targetKind,
        targetId: comments.targetId,
        authorMbti: comments.authorMbti,
        nickname: comments.nickname,
        content: comments.content,
        likes: comments.likes,
        createdAt: comments.createdAt,
      })
      .from(comments)
      .where(whereClause)
      .orderBy(desc(comments.createdAt));

    return NextResponse.json({ comments: rows });
  } catch (err) {
    console.error('GET /api/comments error:', err);
    return NextResponse.json({ error: '댓글 조회 실패' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const targetKind = String(body.targetKind ?? 'mbti');
    const targetId = String(body.targetId ?? '').trim();
    const authorMbti = String(body.authorMbti ?? '').toUpperCase();
    const nickname = String(body.nickname ?? '').trim();
    const password = String(body.password ?? '').trim();
    const content = String(body.content ?? '').trim();

    if (!targetId || !authorMbti || !nickname || password.length !== 4 || !content) {
      return NextResponse.json(
        { error: '닉네임, 4자리 비밀번호, 내용을 모두 입력해 주세요.' },
        { status: 400 }
      );
    }

    const [inserted] = await db
      .insert(comments)
      .values({
        targetKind,
        targetId,
        authorMbti,
        nickname,
        passwordHash: hashPin(password),
        content,
      })
      .returning({
        id: comments.id,
        targetKind: comments.targetKind,
        targetId: comments.targetId,
        authorMbti: comments.authorMbti,
        nickname: comments.nickname,
        content: comments.content,
        likes: comments.likes,
        createdAt: comments.createdAt,
      });

    return NextResponse.json({ comment: inserted }, { status: 201 });
  } catch (err) {
    console.error('POST /api/comments error:', err);
    return NextResponse.json({ error: '댓글 등록 실패' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const id = Number(body.id);
    if (!id) {
      return NextResponse.json({ error: '유효하지 않은 댓글 ID입니다.' }, { status: 400 });
    }

    const [updated] = await db
      .update(comments)
      .set({ likes: sql`${comments.likes} + 1` })
      .where(eq(comments.id, id))
      .returning({ id: comments.id, likes: comments.likes });

    return NextResponse.json({ comment: updated });
  } catch (err) {
    console.error('PATCH /api/comments error:', err);
    return NextResponse.json({ error: '좋아요 처리 실패' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json();
    const id = Number(body.id);
    const password = String(body.password ?? '').trim();

    if (!id || !password) {
      return NextResponse.json({ error: '댓글 ID와 비밀번호가 필요합니다.' }, { status: 400 });
    }

    const [existing] = await db
      .select({ id: comments.id, passwordHash: comments.passwordHash })
      .from(comments)
      .where(eq(comments.id, id))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: '댓글을 찾을 수 없습니다.' }, { status: 404 });
    }

    if (!verifyPin(password, existing.passwordHash)) {
      return NextResponse.json({ error: '비밀번호가 일치하지 않습니다.' }, { status: 403 });
    }

    await db.delete(comments).where(eq(comments.id, id));
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('DELETE /api/comments error:', err);
    return NextResponse.json({ error: '댓글 삭제 실패' }, { status: 500 });
  }
}
