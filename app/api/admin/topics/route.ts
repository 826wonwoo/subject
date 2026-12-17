import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/src/db';
import { balanceTopics } from '@/src/db/schema';
import { isAdminRequest } from '@/src/lib/adminAuth';

export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: '관리자 인증이 필요합니다.' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: '요청을 읽을 수 없습니다.' }, { status: 400 });
  }

  const optionA =
    typeof body === 'object' && body !== null && 'optionA' in body && typeof body.optionA === 'string'
      ? body.optionA.trim()
      : '';
  const optionB =
    typeof body === 'object' && body !== null && 'optionB' in body && typeof body.optionB === 'string'
      ? body.optionB.trim()
      : '';
  if (!optionA || !optionB || optionA.length > 120 || optionB.length > 120) {
    return NextResponse.json({ error: '각 선택지를 1~120자로 입력해 주세요.' }, { status: 400 });
  }

  try {
    const [topic] = await db
      .insert(balanceTopics)
      .values({ optionA, optionB })
      .returning({ id: balanceTopics.id, optionA: balanceTopics.optionA, optionB: balanceTopics.optionB });

    return NextResponse.json({ topic }, { status: 201 });
  } catch (error) {
    console.error('POST /api/admin/topics error:', error);
    return NextResponse.json(
      { error: '주제 등록 실패. DB에 새 스키마를 적용했는지 확인해 주세요.' },
      { status: 500 }
    );
  }
}
