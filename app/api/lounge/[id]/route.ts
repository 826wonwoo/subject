import { NextRequest, NextResponse } from 'next/server';
import { and, eq, sql } from 'drizzle-orm';
import { db } from '@/src/db';
import { comments, loungePosts } from '@/src/db/schema';
import { verifyPin } from '@/src/lib/auth';

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(_request: NextRequest, context: RouteContext) {
  const { id: rawId } = await context.params;
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id < 1) {
    return NextResponse.json({ error: '유효하지 않은 게시글 ID입니다.' }, { status: 400 });
  }

  try {
    const [post] = await db
      .update(loungePosts)
      .set({ likes: sql`${loungePosts.likes} + 1` })
      .where(eq(loungePosts.id, id))
      .returning({ id: loungePosts.id, likes: loungePosts.likes });

    if (!post) return NextResponse.json({ error: '게시글을 찾을 수 없습니다.' }, { status: 404 });
    return NextResponse.json({ post });
  } catch (error) {
    console.error('PATCH /api/lounge/[id] error:', error);
    return NextResponse.json({ error: '공감 처리에 실패했습니다.' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const { id: rawId } = await context.params;
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id < 1) {
    return NextResponse.json({ error: '유효하지 않은 게시글 ID입니다.' }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: '삭제 비밀번호를 확인해 주세요.' }, { status: 400 });
  }

  const password =
    typeof body === 'object' && body !== null && 'password' in body && typeof body.password === 'string'
      ? body.password
      : '';
  if (!/^\d{4}$/.test(password)) {
    return NextResponse.json({ error: '4자리 삭제 비밀번호가 필요합니다.' }, { status: 400 });
  }

  try {
    const [existing] = await db
      .select({ id: loungePosts.id, passwordHash: loungePosts.passwordHash })
      .from(loungePosts)
      .where(eq(loungePosts.id, id))
      .limit(1);

    if (!existing) return NextResponse.json({ error: '게시글을 찾을 수 없습니다.' }, { status: 404 });
    if (!verifyPin(password, existing.passwordHash)) {
      return NextResponse.json({ error: '비밀번호가 일치하지 않습니다.' }, { status: 403 });
    }

    await db.batch([
      db.delete(comments).where(and(eq(comments.targetKind, 'lounge'), eq(comments.targetId, String(id)))),
      db.delete(loungePosts).where(eq(loungePosts.id, id)),
    ]);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/lounge/[id] error:', error);
    return NextResponse.json({ error: '게시글 삭제에 실패했습니다.' }, { status: 500 });
  }
}
