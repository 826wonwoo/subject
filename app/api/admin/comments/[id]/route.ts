import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/src/db';
import { comments } from '@/src/db/schema';
import { isAdminRequest } from '@/src/lib/adminAuth';

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: '관리자 인증이 필요합니다.' }, { status: 401 });
  }

  const { id: rawId } = await context.params;
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id < 1) {
    return NextResponse.json({ error: '유효하지 않은 댓글 ID입니다.' }, { status: 400 });
  }

  try {
    const deleted = await db.delete(comments).where(eq(comments.id, id)).returning({ id: comments.id });
    if (deleted.length === 0) {
      return NextResponse.json({ error: '댓글을 찾을 수 없습니다.' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/admin/comments/[id] error:', error);
    return NextResponse.json({ error: '댓글 삭제에 실패했습니다.' }, { status: 500 });
  }
}
