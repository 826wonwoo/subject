'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Crown, Flame, MessageSquare, Sparkles, ThumbsUp } from 'lucide-react';
import { MBTI_DATA, MBTI_LIST, MbtiGroup, MbtiType } from '@/src/data/mbtiData';
import { GROUP_THEME } from '@/src/lib/mbtiTheme';
import { useMyMbti } from '@/src/components/Header';
import { HOT_TOPICS, INITIAL_COMMENTS, MbtiComment } from '@/src/data/communityData';

type FilterGroup = 'ALL' | MbtiGroup;

const GROUP_FILTERS: { key: FilterGroup; label: string }[] = [
  { key: 'ALL', label: '전체 16유형' },
  { key: 'NT', label: 'NT 분석가형' },
  { key: 'NF', label: 'NF 외교관형' },
  { key: 'SJ', label: 'SJ 관리자형' },
  { key: 'SP', label: 'SP 탐험가형' },
];

export default function HomePage() {
  const [selectedGroup, setSelectedGroup] = useState<FilterGroup>('ALL');
  const [quickPickerOpen, setQuickPickerOpen] = useState(false);
  const { myMbti, setMyMbti } = useMyMbti();
  const [comments, setComments] = useState<MbtiComment[]>(INITIAL_COMMENTS);

  useEffect(() => {
    fetch('/api/comments?targetKind=mbti')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.comments?.length) {
          setComments(
            data.comments.map((c: { id: number; targetId: MbtiType; authorMbti: MbtiType; nickname: string; content: string; likes: number; createdAt: string }) => ({
              id: String(c.id),
              targetType: c.targetId,
              authorMbti: c.authorMbti,
              nickname: c.nickname,
              password: '',
              content: c.content,
              likes: c.likes,
              createdAt: c.createdAt,
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  const filteredList =
    selectedGroup === 'ALL'
      ? MBTI_LIST
      : MBTI_LIST.filter((item) => item.group === selectedGroup);

  const getOwnerCommentCount = (type: MbtiType) =>
    comments.filter((c) => c.targetType === type && c.authorMbti === type).length;

  const top3OwnerComments = [...comments]
    .filter((c) => c.targetType === c.authorMbti)
    .sort((a, b) => b.likes - a.likes)
    .slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      {/* 히어로 섹션 */}
      <section className="mb-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-7 shadow-xs lg:col-span-7 sm:p-9">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
              <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
              16유형 연애·성향 백과사전 &amp; 당사자 등판 커뮤니티
            </div>
            <h1 className="mt-4 text-2xl font-extrabold leading-snug tracking-tight text-slate-900 sm:text-3xl">
              남들이 말하는 MBTI 말고,
              <br />
              진짜 당사자들의 연애 등판기
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              일방적인 성격 정의는 그만! 실제 해당 MBTI 당사자들이 직접 등판해
              &lsquo;인정/억까&rsquo;를 판별하고 연애 고민에 리얼한 코칭을 남깁니다.
            </p>
          </div>

          <div className="mt-6">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setQuickPickerOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-slate-800"
              >
                <Crown className="h-4 w-4 text-amber-400" />
                {myMbti ? `내 MBTI: ${myMbti} (변경하기)` : '내 MBTI 빠른 선택'}
              </button>
              {myMbti && (
                <Link
                  href={`/mbti/${myMbti}`}
                  className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-100"
                >
                  내 유형 페이지로 등판하기
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>

            {quickPickerOpen && (
              <div className="mt-3 grid grid-cols-4 gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-8">
                {MBTI_LIST.map((item) => {
                  const theme = GROUP_THEME[item.group];
                  const selected = myMbti === item.type;
                  return (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => {
                        setMyMbti(item.type);
                        setQuickPickerOpen(false);
                      }}
                      className={`rounded-xl border py-1.5 text-xs font-bold transition ${
                        selected
                          ? `${theme.badge} ring-2 ring-slate-900/20`
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {item.type}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* 우측: 오늘의 인기 토론 요약 위젯 */}
        <div className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
                <Flame className="h-4 w-4 text-rose-500" />
                오늘의 인기 토론 요약
              </span>
              <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-600">
                실시간 HOT
              </span>
            </div>
            <div className="mt-4 space-y-2.5">
              {HOT_TOPICS.map((topic) => {
                const theme = GROUP_THEME[MBTI_DATA[topic.type].group];
                return (
                  <Link
                    key={topic.type}
                    href={`/mbti/${topic.type}`}
                    className="block rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 transition hover:border-slate-200 hover:bg-slate-100/70"
                  >
                    <div className="flex items-center justify-between">
                      <span className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${theme.badge}`}>
                        {topic.type}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-400">
                        {topic.participants}명 참여 중
                      </span>
                    </div>
                    <p className="mt-2 text-xs font-bold text-slate-800 sm:text-sm">
                      {topic.title}
                    </p>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="mb-8">
        <Link
          href="/lounge"
          className="group flex items-center justify-between gap-4 rounded-3xl border border-indigo-100 bg-gradient-to-r from-indigo-50 via-white to-violet-50 px-5 py-5 shadow-xs transition hover:border-indigo-200 hover:shadow-sm sm:px-7"
        >
          <div className="flex min-w-0 items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-extrabold text-slate-900 sm:text-lg">MBTI 라운지</h2>
                <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-extrabold text-indigo-700">NEW</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                유형 이야기와 연애 경험을 나누고, 다른 사람들의 생각도 둘러보세요.
              </p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 shrink-0 text-indigo-400 transition-transform group-hover:translate-x-1 group-hover:text-indigo-700" />
        </Link>
      </section>

      {/* 기질 필터 탭 */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold text-slate-900">16유형 연애 백과</h2>
        <div className="flex flex-wrap gap-1.5">
          {GROUP_FILTERS.map((filter) => {
            const active = selectedGroup === filter.key;
            return (
              <button
                key={filter.key}
                type="button"
                onClick={() => setSelectedGroup(filter.key)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition sm:text-sm ${
                  active
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 16유형 4×4 그리드 맵 */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {filteredList.map((profile) => {
          const theme = GROUP_THEME[profile.group];
          const ownerCount = getOwnerCommentCount(profile.type);

          return (
            <Link
              key={profile.type}
              href={`/mbti/${profile.type}`}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-slate-300 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${theme.badge}`}>
                    {profile.group}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                    <MessageSquare className="h-3 w-3 text-amber-600" />
                    당사자 의견 {ownerCount}
                  </span>
                </div>

                <div className="mt-3.5 flex items-baseline justify-between">
                  <h3 className="text-2xl font-black tracking-tight text-slate-900">
                    {profile.type}
                  </h3>
                  <ArrowRight className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-1 group-hover:text-slate-600" />
                </div>

                <p className="mt-1 text-sm font-bold text-slate-700">{profile.nickname}</p>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3.5">
                {profile.keywords.map((kw) => (
                  <span
                    key={kw}
                    className="rounded-lg bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-600"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </Link>
          );
        })}
      </section>

      {/* 하단 베스트 '당사자 등판' 댓글 TOP 3 미리보기 카드 영역 */}
      <section id="qna" className="mt-12">
        <div className="mb-4 flex items-center gap-2">
          <Crown className="h-5 w-5 text-amber-500" />
          <h2 className="text-lg font-extrabold text-slate-900">
            베스트 &lsquo;당사자 등판&rsquo; 댓글 TOP 3
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {top3OwnerComments.map((comment, idx) => {
            const theme = GROUP_THEME[MBTI_DATA[comment.targetType].group];
            return (
              <Link
                key={comment.id}
                href={`/mbti/${comment.targetType}`}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:border-slate-300 hover:shadow-md"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 text-[11px] font-bold text-white">
                      {idx + 1}
                    </span>
                    <span className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${theme.badge}`}>
                      {comment.authorMbti}
                    </span>
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                      👑 당사자 등판
                    </span>
                  </div>
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-700">
                    &ldquo;{comment.content}&rdquo;
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <span className="font-semibold text-slate-700">{comment.nickname}</span>
                  <span className="inline-flex items-center gap-1 font-bold text-indigo-600">
                    <ThumbsUp className="h-3.5 w-3.5" />
                    {comment.likes}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
