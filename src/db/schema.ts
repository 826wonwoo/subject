import {
  pgTable,
  serial,
  text,
  integer,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

// 1. 인정/억까 투표 테이블 (guest_uuid 기준 중복 투표 방지)
export const factVotes = pgTable(
  'fact_votes',
  {
    id: serial('id').primaryKey(),
    mbtiType: text('mbti_type').notNull(),
    guestUuid: text('guest_uuid').notNull(),
    voteType: text('vote_type').notNull(), // 'agree' | 'disagree'
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('fact_votes_mbti_guest_idx').on(table.mbtiType, table.guestUuid),
  ]
);

// 2. MBTI 소환 Q&A 게시판 테이블
export const qnaPosts = pgTable('qna_posts', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  authorMbti: text('author_mbti').notNull(),
  targetMbti: text('target_mbti').notNull(),
  nickname: text('nickname').notNull(),
  passwordHash: text('password_hash').notNull(),
  likes: integer('likes').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 3. 통합 댓글 테이블 (백과사전 상세 페이지 & Q&A 게시글 공용)
export const comments = pgTable('comments', {
  id: serial('id').primaryKey(),
  targetKind: text('target_kind').notNull(), // 'mbti' | 'qna'
  targetId: text('target_id').notNull(), // MBTI 코드(예: 'INTJ') 또는 qnaPosts.id 문자열
  authorMbti: text('author_mbti').notNull(),
  nickname: text('nickname').notNull(),
  passwordHash: text('password_hash').notNull(),
  content: text('content').notNull(),
  likes: integer('likes').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 4. 운영자가 등록하는 밸런스 토론 주제
export const balanceTopics = pgTable('balance_topics', {
  id: serial('id').primaryKey(),
  optionA: text('option_a').notNull(),
  optionB: text('option_b').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 5. MBTI 라운지 자유 게시글
export const loungePosts = pgTable('lounge_posts', {
  id: serial('id').primaryKey(),
  category: text('category').notNull(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  authorMbti: text('author_mbti'),
  nickname: text('nickname').notNull(),
  passwordHash: text('password_hash').notNull(),
  likes: integer('likes').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
