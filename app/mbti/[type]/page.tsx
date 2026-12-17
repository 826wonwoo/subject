'use client';

import { FormEvent, Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  Crown,
  HeartHandshake,
  MessageCircle,
  Send,
  ShieldAlert,
  ThumbsUp,
  Trash2,
  XCircle,
} from 'lucide-react';
import { MBTI_DATA, MBTI_LIST, MbtiType, SituationKey } from '@/src/data/mbtiData';
import { GROUP_THEME } from '@/src/lib/mbtiTheme';
import { useMyMbti } from '@/src/components/Header';
import MbtiRadarChart from '@/src/components/MbtiRadarChart';
import { getGuestUuid } from '@/src/lib/guest';

interface DbComment {
  id: number;
  targetKind: string;
  targetId: string;
  authorMbti: MbtiType;
  nickname: string;
  content: string;
  likes: number;
  createdAt: string;
}

interface VoteState {
  agree: number;
  disagree: number;
}

const SITUATION_TABS: { key: SituationKey; label: string }[] = [
  { key: 'contact', label: '연락 문제' },
  { key: 'fight', label: '싸웠을 때' },
  { key: 'flirting', label: '썸 탈 때' },
  { key: 'breakup', label: '이별 징조' },
];

function MbtiDetailContent() {
  const params = useParams<{ type: string }>();
  const rawType = (params?.type ?? '').toUpperCase() as MbtiType;
  const profile = MBTI_DATA[rawType];

  const { myMbti } = useMyMbti();
  const [activeTab, setActiveTab] = useState<SituationKey>('contact');

  const [votes, setVotes] = useState<VoteState>({ agree: 3, disagree: 1 });
  const [userVoted, setUserVoted] = useState<'agree' | 'disagree' | null>(null);

  const [comments, setComments] = useState<DbComment[]>([]);
  const [onlyOwner, setOnlyOwner] = useState(false);

  const [authorMbti, setAuthorMbti] = useState<MbtiType>(rawType || 'INTJ');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [content, setContent] = useState('');

  useEffect(() => {
    if (myMbti) {
      setAuthorMbti(myMbti);
    }
  }, [myMbti]);

  useEffect(() => {
    if (!profile) return;
    const guestUuid = getGuestUuid();

    fetch(`/api/votes?mbtiType=${profile.type}&guestUuid=${encodeURIComponent(guestUuid)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setVotes({ agree: data.agree, disagree: data.disagree });
          setUserVoted(data.userVote);
        }
      })
      .catch(() => {});

    fetch(`/api/comments?targetKind=mbti&targetId=${profile.type}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.comments) {
          setComments(data.comments);
        }
      })
      .catch(() => {});
  }, [profile]);

  if (!profile) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-slate-900">존재하지 않는 MBTI 유형입니다</h1>
        <p className="mt-2 text-sm text-slate-600">16가지 MBTI 유형 중 하나를 선택해 주세요.</p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          16유형 백과로 돌아가기
        </Link>
      </div>
    );
  }

  const theme = GROUP_THEME[profile.group];
  const situation = profile.situations[activeTab];

  const totalVotes = votes.agree + votes.disagree;
  const agreePercent = totalVotes > 0 ? Math.round((votes.agree / totalVotes) * 100) : 50;
  const disagreePercent = 100 - agreePercent;

  const handleVote = async (choice: 'agree' | 'disagree') => {
    if (userVoted) {
      alert('이미 이 유형에 투표하셨습니다.');
      return;
    }
    const guestUuid = getGuestUuid();
    const res = await fetch('/api/votes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mbtiType: profile.type,
        guestUuid,
        voteType: choice,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      setVotes({ agree: data.agree, disagree: data.disagree });
      setUserVoted(data.userVote);
    } else {
      const err = await res.json();
      alert(err.error || '투표 처리에 실패했습니다.');
    }
  };

  const handleSubmitComment = async (e: FormEvent) => {
    e.preventDefault();
    if (!nickname.trim() || password.trim().length !== 4 || !content.trim()) {
      alert('닉네임, 4자리 비밀번호, 내용을 모두 입력해 주세요.');
      return;
    }
    const res = await fetch('/api/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        targetKind: 'mbti',
        targetId: profile.type,
        authorMbti,
        nickname: nickname.trim(),
        password: password.trim(),
        content: content.trim(),
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setComments((prev) => [data.comment, ...prev]);
      setNickname('');
      setPassword('');
      setContent('');
    } else {
      const err = await res.json();
      alert(err.error || '댓글 등록에 실패했습니다.');
    }
  };

  const handleDeleteComment = async (comment: DbComment) => {
    const input = window.prompt('삭제용 4자리 비밀번호를 입력하세요.');
    if (input === null) return;
    const res = await fetch('/api/comments', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: comment.id, password: input }),
    });
    if (res.ok) {
      setComments((prev) => prev.filter((c) => c.id !== comment.id));
    } else {
      const err = await res.json();
      alert(err.error || '비밀번호가 일치하지 않습니다.');
    }
  };

  const handleLikeComment = async (id: number) => {
    const res = await fetch('/api/comments', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      const data = await res.json();
      setComments((prev) =>
        prev.map((c) => (c.id === id ? { ...c, likes: data.comment.likes } : c))
      );
    }
  };

  const pageComments = comments.filter(
    (c) => !onlyOwner || c.authorMbti === profile.type
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <Link
        href="/"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        16유형 백과로 돌아가기
      </Link>

      {/* 상단 배너 */}
      <section className={`mb-8 rounded-3xl border p-7 shadow-xs sm:p-9 ${theme.badge}`}>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-extrabold">
                {theme.label}
              </span>
              {myMbti === profile.type && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-xs font-extrabold text-slate-900 shadow-xs">
                  <Crown className="h-3.5 w-3.5" />
                  내 유형
                </span>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-baseline gap-3">
              <h1 className="text-4xl font-black tracking-tight text-slate-900 sm:text-5xl">
                {profile.type}
              </h1>
              <span className="text-lg font-extrabold text-slate-800 sm:text-xl">
                {profile.nickname}
              </span>
            </div>

            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-700 sm:text-base">
              {profile.summary}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {profile.keywords.map((kw) => (
                <span
                  key={kw}
                  className="rounded-xl bg-white/80 px-3 py-1 text-xs font-bold text-slate-800"
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row lg:flex-col">
            <Link
              href={`/mbti/${profile.bestMatch.type}`}
              className="flex items-center justify-between gap-4 rounded-2xl bg-white/90 px-4 py-3 text-slate-900 shadow-xs transition hover:bg-white"
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-700">
                <HeartHandshake className="h-4 w-4" />
                환상 궁합
              </span>
              <span className="rounded-lg bg-emerald-100 px-2.5 py-0.5 text-xs font-black text-emerald-800">
                {profile.bestMatch.type}
              </span>
            </Link>
            <Link
              href={`/mbti/${profile.worstMatch.type}`}
              className="flex items-center justify-between gap-4 rounded-2xl bg-white/90 px-4 py-3 text-slate-900 shadow-xs transition hover:bg-white"
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-rose-700">
                <ShieldAlert className="h-4 w-4" />
                환장 궁합
              </span>
              <span className="rounded-lg bg-rose-100 px-2.5 py-0.5 text-xs font-black text-rose-800">
                {profile.worstMatch.type}
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* 2단 분할 레이아웃 (6:4 비율) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-10">
        <div className="space-y-6 lg:col-span-6">
          <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900">연애 능력치(스탯) 분석</h2>
              <span className="text-xs font-semibold text-slate-400">0 ~ 100 기준</span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {profile.type}의 평균적인 연애 성향 지표입니다.
            </p>
            <div className="mt-2">
              <MbtiRadarChart stats={profile.defaultStats} group={profile.group} />
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <h2 className="text-lg font-extrabold text-slate-900">상황별 연애 공략</h2>
            <div className="mt-4 flex flex-wrap gap-1.5 rounded-2xl bg-slate-100 p-1.5">
              {SITUATION_TABS.map((tab) => {
                const active = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`flex-1 rounded-xl px-3 py-2 text-xs font-bold transition sm:text-sm ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 space-y-3">
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                <div className="flex items-center gap-2 text-xs font-extrabold text-slate-900 sm:text-sm">
                  <MessageCircle className="h-4 w-4 text-indigo-600" />
                  진짜 속마음
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">{situation.innerThought}</p>
              </div>

              <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/60 p-4">
                <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-900 sm:text-sm">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  추천 행동 (DO)
                </div>
                <p className="mt-2 text-sm leading-relaxed text-emerald-950/90">{situation.doAction}</p>
              </div>

              <div className="rounded-2xl border border-rose-200/80 bg-rose-50/60 p-4">
                <div className="flex items-center gap-2 text-xs font-extrabold text-rose-900 sm:text-sm">
                  <XCircle className="h-4 w-4 text-rose-600" />
                  금기 행동 (DON&apos;T)
                </div>
                <p className="mt-2 text-sm leading-relaxed text-rose-950/90">{situation.dontAction}</p>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <h2 className="text-lg font-extrabold text-slate-900">
              이 설명, 실제 당신과 일치하나요?
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              현재까지 총 {totalVotes.toLocaleString()}명이 팩트체크에 참여했습니다.
            </p>

            <div className="mt-4 overflow-hidden rounded-full bg-slate-100 p-1">
              <div className="flex h-4 w-full overflow-hidden rounded-full">
                <div
                  className="bg-emerald-500 transition-all duration-500"
                  style={{ width: `${agreePercent}%` }}
                />
                <div
                  className="bg-rose-500 transition-all duration-500"
                  style={{ width: `${disagreePercent}%` }}
                />
              </div>
            </div>

            <div className="mt-2 flex items-center justify-between text-xs font-bold">
              <span className="text-emerald-700">⭕ 완전 인정 {agreePercent}% ({votes.agree}표)</span>
              <span className="text-rose-700">❌ 완전 억까 {disagreePercent}% ({votes.disagree}표)</span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleVote('agree')}
                className={`rounded-2xl border py-3 text-sm font-extrabold transition ${
                  userVoted === 'agree'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-500/20'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-emerald-50/50'
                }`}
              >
                ⭕ 완전 인정
              </button>
              <button
                type="button"
                onClick={() => handleVote('disagree')}
                className={`rounded-2xl border py-3 text-sm font-extrabold transition ${
                  userVoted === 'disagree'
                    ? 'border-rose-500 bg-rose-50 text-rose-800 ring-2 ring-rose-500/20'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-rose-50/50'
                }`}
              >
                ❌ 완전 억까
              </button>
            </div>
          </section>
        </div>

        <aside className="lg:col-span-4">
          <div className="sticky top-20 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900">
                실시간 당사자 등판 ({pageComments.length})
              </h2>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setOnlyOwner(false)}
                className={`rounded-lg py-1.5 text-xs font-bold transition ${
                  !onlyOwner ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                }`}
              >
                전체 의견 보기
              </button>
              <button
                type="button"
                onClick={() => setOnlyOwner(true)}
                className={`rounded-lg py-1.5 text-xs font-bold transition ${
                  onlyOwner ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                }`}
              >
                {profile.type} 당사자만
              </button>
            </div>

            <form onSubmit={handleSubmitComment} className="mt-4 space-y-2.5 border-b border-slate-100 pb-4">
              <div className="grid grid-cols-3 gap-2">
                <select
                  value={authorMbti}
                  onChange={(e) => setAuthorMbti(e.target.value as MbtiType)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-bold text-slate-800 outline-none focus:border-slate-400"
                >
                  {MBTI_LIST.map((m) => (
                    <option key={m.type} value={m.type}>
                      {m.type}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="닉네임"
                  maxLength={12}
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-800 outline-none focus:border-slate-400"
                />
                <input
                  type="password"
                  placeholder="비번 4자리"
                  maxLength={4}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-800 outline-none focus:border-slate-400"
                />
              </div>

              <div className="flex gap-2">
                <textarea
                  rows={2}
                  placeholder={`${profile.type}에 대한 솔직한 코칭을 남겨주세요!`}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-800 outline-none focus:border-slate-400"
                />
                <button
                  type="submit"
                  className="flex items-center justify-center rounded-xl bg-slate-900 px-3.5 text-white transition hover:bg-slate-800"
                  aria-label="댓글 등록"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </form>

            <div className="mt-4 max-h-[460px] space-y-3 overflow-y-auto pr-1">
              {pageComments.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-400">
                  아직 등록된 의견이 없습니다. 첫 번째로 등판해 보세요!
                </p>
              ) : (
                pageComments.map((comment) => {
                  const isOwnerComment = comment.authorMbti === profile.type;
                  const authorTheme = GROUP_THEME[MBTI_DATA[comment.authorMbti].group];
                  return (
                    <div
                      key={comment.id}
                      className={`rounded-2xl border p-3.5 ${
                        isOwnerComment
                          ? 'border-amber-200 bg-amber-50/40'
                          : 'border-slate-100 bg-slate-50/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${authorTheme.badge}`}
                          >
                            {comment.authorMbti}
                          </span>
                          {isOwnerComment && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-200/80 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
                              👑 당사자 등판
                            </span>
                          )}
                          <span className="text-xs font-bold text-slate-800">{comment.nickname}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteComment(comment)}
                          className="text-slate-300 transition hover:text-rose-500"
                          aria-label="댓글 삭제"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <p className="mt-2 text-xs leading-relaxed text-slate-700">{comment.content}</p>

                      <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400">
                        <span>{new Date(comment.createdAt).toLocaleDateString('ko-KR')}</span>
                        <button
                          type="button"
                          onClick={() => handleLikeComment(comment.id)}
                          className="inline-flex items-center gap-1 font-semibold text-slate-500 transition hover:text-indigo-600"
                        >
                          <ThumbsUp className="h-3 w-3" />
                          {comment.likes}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function MbtiDetailPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-12 text-center text-sm text-slate-400">로딩 중...</div>}>
      <MbtiDetailContent />
    </Suspense>
  );
}
