import { NextRequest, NextResponse } from 'next/server';
import { and, eq, sql } from 'drizzle-orm';
import { db } from '@/src/db';
import { factVotes } from '@/src/db/schema';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const mbtiType = searchParams.get('mbtiType')?.toUpperCase();
    const guestUuid = searchParams.get('guestUuid') ?? '';

    if (!mbtiType) {
      return NextResponse.json({ error: 'mbtiType이 필요합니다.' }, { status: 400 });
    }

    const rows = await db
      .select({
        voteType: factVotes.voteType,
        count: sql<number>`count(*)::int`,
      })
      .from(factVotes)
      .where(eq(factVotes.mbtiType, mbtiType))
      .groupBy(factVotes.voteType);

    let agree = 0;
    let disagree = 0;
    for (const r of rows) {
      if (r.voteType === 'agree') agree = r.count;
      if (r.voteType === 'disagree') disagree = r.count;
    }

    let userVote: 'agree' | 'disagree' | null = null;
    if (guestUuid) {
      const existing = await db
        .select({ voteType: factVotes.voteType })
        .from(factVotes)
        .where(and(eq(factVotes.mbtiType, mbtiType), eq(factVotes.guestUuid, guestUuid)))
        .limit(1);
      if (existing[0]) {
        userVote = existing[0].voteType as 'agree' | 'disagree';
      }
    }

    return NextResponse.json({ agree, disagree, userVote });
  } catch (err) {
    console.error('GET /api/votes error:', err);
    return NextResponse.json({ error: '투표 조회 실패' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const mbtiType = String(body.mbtiType ?? '').toUpperCase();
    const guestUuid = String(body.guestUuid ?? '').trim();
    const voteType = body.voteType === 'agree' ? 'agree' : body.voteType === 'disagree' ? 'disagree' : null;

    if (!mbtiType || !guestUuid || !voteType) {
      return NextResponse.json({ error: '필수 파라미터가 누락되었습니다.' }, { status: 400 });
    }

    const existing = await db
      .select({ id: factVotes.id })
      .from(factVotes)
      .where(and(eq(factVotes.mbtiType, mbtiType), eq(factVotes.guestUuid, guestUuid)))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json(
        { error: '이미 이 유형에 투표하셨습니다. (중복 투표 불가)' },
        { status: 409 }
      );
    }

    await db.insert(factVotes).values({
      mbtiType,
      guestUuid,
      voteType,
    });

    const rows = await db
      .select({
        voteType: factVotes.voteType,
        count: sql<number>`count(*)::int`,
      })
      .from(factVotes)
      .where(eq(factVotes.mbtiType, mbtiType))
      .groupBy(factVotes.voteType);

    let agree = 0;
    let disagree = 0;
    for (const r of rows) {
      if (r.voteType === 'agree') agree = r.count;
      if (r.voteType === 'disagree') disagree = r.count;
    }

    return NextResponse.json({ agree, disagree, userVote: voteType }, { status: 201 });
  } catch (err) {
    console.error('POST /api/votes error:', err);
    return NextResponse.json({ error: '투표 저장 실패' }, { status: 500 });
  }
}
