import { NextRequest, NextResponse } from 'next/server';
import { eq, sql } from 'drizzle-orm';
import { db } from '@/src/db';
import { qnaPosts } from '@/src/db/schema';
import { verifyPin } from '@/src/lib/auth';

export async function PATCH(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: rawId } = await context.params;
    const id = Number(rawId);
    if (!id) {
      return NextResponse.json({ error: '유효하지 않은 게시글 ID입니다.' }, { status: 400 });
    }

    const [updated] = await db
      .update(qnaPosts)
      .set({ likes: sql`${qnaPosts.likes} + 1` })
      .where(eq(qnaPosts.id, id))
      .returning({ id: qnaPosts.id, likes: qnaPosts.likes });

    return NextResponse.json({ post: updated });
  } catch (err) {
    console.error('PATCH /api/qna/[id] error:', err);
    return NextResponse.json({ error: '공감 처리 실패' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: rawId } = await context.params;
    const id = Number(rawId);
    const body = await req.json();
    const password = String(body.password ?? '').trim();

    if (!id || !password) {
      return NextResponse.json({ error: '게시글 ID와 비밀번호가 필요합니다.' }, { status: 400 });
    }

    const [existing] = await db
      .select({ id: qnaPosts.id, passwordHash: qnaPosts.passwordHash })
      .from(qnaPosts)
      .where(eq(qnaPosts.id, id))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: '게시글을 찾을 수 없습니다.' }, { status: 404 });
    }

    if (!verifyPin(password, existing.passwordHash)) {
      return NextResponse.json({ error: '비밀번호가 일치하지 않습니다.' }, { status: 403 });
    }

    await db.delete(qnaPosts).where(eq(qnaPosts.id, id));
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('DELETE /api/qna/[id] error:', err);
    return NextResponse.json({ error: '게시글 삭제 실패' }, { status: 500 });
  }
}
