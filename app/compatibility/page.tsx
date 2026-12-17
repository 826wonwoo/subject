'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Heart,
  Lightbulb,
  Send,
  Sparkles,
  Star,
  ThumbsUp,
  Trash2,
  Trophy,
} from 'lucide-react';
import { MBTI_DATA, MBTI_LIST, MbtiType } from '@/src/data/mbtiData';
import { GROUP_THEME } from '@/src/lib/mbtiTheme';
import { useMyMbti } from '@/src/components/Header';

interface CompatibilityComment {
  id: number;
  targetKind: string;
  targetId: string;
  authorMbti: MbtiType;
  nickname: string;
  content: string;
  likes: number;
  createdAt: string;
}

function calculateCompatibility(a: MbtiType, b: MbtiType) {
  const profA = MBTI_DATA[a];
  const profB = MBTI_DATA[b];

  let score = 72;
  let title = '서로를 알아가는 담백한 케미';

  if (profA.bestMatch.type === b || profB.bestMatch.type === a) {
    score = 96;
    title = '영혼의 단짝';
  } else if (profA.worstMatch.type === b || profB.worstMatch.type === a) {
    score = 42;
    title = '창과 방패의 환장 케미';
  } else if (a === b) {
    score = 84;
    title = '말 안 해도 통하는 거울 케미';
  } else if (profA.group === profB.group) {
    score = 86;
    title = '가치관이 닮은 안정적 케미';
  } else if (a[1] === b[1]) {
    score = 81;
    title = '대화 코드가 맞는 티키타카 케미';
  } else if (a[0] !== b[0] && a[3] !== b[3]) {
    score = 78;
    title = '부족한 면을 채워주는 보완 케미';
  }

  const synergy =
    profA.bestMatch.type === b
      ? profA.bestMatch.reason
      : profB.bestMatch.type === a
        ? profB.bestMatch.reason
        : `${a}(${profA.nickname})의 ${profA.keywords[0]} 성향과 ${b}(${profB.nickname})의 ${profB.keywords[0]} 성향이 만나 새로운 연애 리듬을 만들어냅니다.`;

  const conflict =
    profA.worstMatch.type === b
      ? profA.worstMatch.reason
      : profB.worstMatch.type === a
        ? profB.worstMatch.reason
        : `${a}는 "${profA.situations.contact.innerThought.slice(0, 28)}..." 같은 속마음을, ${b}는 "${profB.situations.fight.innerThought.slice(0, 28)}..." 같은 반응을 보이기 쉬워 템포 조절이 필요합니다.`;

  const advice = `${a}에게는 "${profA.situations.contact.doAction}"가, ${b}에게는 "${profB.situations.fight.doAction}"가 가장 효과적인 연애 치트키입니다.`;

  return { score, title, synergy, conflict, advice };
}

export default function CompatibilityPage() {
  const { myMbti } = useMyMbti();
  const [typeA, setTypeA] = useState<MbtiType>('ENFP');
  const [typeB, setTypeB] = useState<MbtiType>('INTJ');

  const [comments, setComments] = useState<CompatibilityComment[]>([]);
  const [authorMbti, setAuthorMbti] = useState<MbtiType>('ENFP');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState('');

  useEffect(() => {
    if (myMbti) {
      setTypeA(myMbti);
      setAuthorMbti(myMbti);
    }
  }, [myMbti]);

  const pairKey = useMemo(() => [typeA, typeB].sort().join('-'), [typeA, typeB]);
  const result = useMemo(() => calculateCompatibility(typeA, typeB), [typeA, typeB]);

  const rankings = useMemo(() => {
    return MBTI_LIST.map((m) => {
      const calc = calculateCompatibility(typeA, m.type);
      return {
        type: m.type,
        nickname: m.nickname,
        group: m.group,
        score: calc.score,
        title: calc.title,
      };
    }).sort((x, y) => y.score - x.score);
  }, [typeA]);

  const fetchReviews = async (key: string) => {
    try {
      const res = await fetch(`/api/comments?targetKind=compatibility&targetId=${key}`);
      if (res.ok) {
        const data = await res.json();
        setComments(data.comments ?? []);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchReviews(pairKey);
  }, [pairKey]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!nickname.trim() || password.trim().length !== 4 || !content.trim()) {
      alert('닉네임, 4자리 비밀번호, 후기 내용을 모두 입력해 주세요.');
      return;
    }

    const res = await fetch('/api/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        targetKind: 'compatibility',
        targetId: pairKey,
        authorMbti,
        nickname: nickname.trim(),
        password: password.trim(),
        content: `[별점 ${rating}점] ${content.trim()}`,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      setComments((prev) => [data.comment, ...prev]);
      setNickname('');
      setPassword('');
      setContent('');
      setRating(5);
    } else {
      const err = await res.json();
      alert(err.error || '후기 등록에 실패했습니다.');
    }
  };

  const handleDelete = async (id: number) => {
    const input = window.prompt('삭제용 4자리 비밀번호를 입력하세요.');
    if (!input) return;
    const res = await fetch('/api/comments', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, password: input }),
    });
    if (res.ok) {
      setComments((prev) => prev.filter((c) => c.id !== id));
    } else {
      const err = await res.json();
      alert(err.error || '비밀번호가 일치하지 않습니다.');
    }
  };

  const handleLike = async (id: number) => {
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

  const themeA = GROUP_THEME[MBTI_DATA[typeA].group];
  const themeB = GROUP_THEME[MBTI_DATA[typeB].group];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      {/* 상단 타이틀 */}
      <section className="mb-8 rounded-3xl border border-slate-200/80 bg-white p-7 shadow-xs sm:p-9">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-600">
          <Heart className="h-3.5 w-3.5" />
          MBTI 연애 케미스트리
        </div>
        <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
          우리 둘의 연애 궁합 계산기
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          두 MBTI를 선택하면 즉시 궁합 점수와 시너지·갈등 포인트, 그리고 실제 커플들의 현실 후기를 확인할 수 있습니다.
        </p>

        {/* 상단 매칭 선택기 (좌: 내 MBTI / 우: 상대 MBTI) */}
        <div className="mt-6 grid grid-cols-1 items-center gap-4 md:grid-cols-11">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 md:col-span-5">
            <label className="block text-xs font-bold text-slate-500">내 MBTI 선택</label>
            <div className="mt-2 flex items-center gap-3">
              <span className={`rounded-full border px-2.5 py-1 text-xs font-extrabold ${themeA.badge}`}>
                {MBTI_DATA[typeA].group}
              </span>
              <select
                value={typeA}
                onChange={(e) => setTypeA(e.target.value as MbtiType)}
                className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-base font-black text-slate-900 outline-none focus:border-slate-400"
              >
                {MBTI_LIST.map((m) => (
                  <option key={m.type} value={m.type}>
                    {m.type} ({m.nickname})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-center md:col-span-1">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-500 text-white shadow-sm">
              <Heart className="h-5 w-5" />
            </span>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 md:col-span-5">
            <label className="block text-xs font-bold text-slate-500">상대 MBTI 선택</label>
            <div className="mt-2 flex items-center gap-3">
              <span className={`rounded-full border px-2.5 py-1 text-xs font-extrabold ${themeB.badge}`}>
                {MBTI_DATA[typeB].group}
              </span>
              <select
                value={typeB}
                onChange={(e) => setTypeB(e.target.value as MbtiType)}
                className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-base font-black text-slate-900 outline-none focus:border-slate-400"
              >
                {MBTI_LIST.map((m) => (
                  <option key={m.type} value={m.type}>
                    {m.type} ({m.nickname})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* 궁합 결과 카드 */}
      <section
        key={pairKey}
        className="mb-8 rounded-3xl border border-slate-200/80 bg-white p-7 shadow-xs transition-all duration-300 sm:p-9"
      >
        <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-center">
          <div>
            <span className="text-xs font-bold text-indigo-600">
              {typeA} × {typeB} 케미스트리 결과
            </span>
            <h2 className="mt-1 text-2xl font-black text-slate-900 sm:text-3xl">
              {result.title}
            </h2>
          </div>
          <div className="flex items-baseline gap-1 rounded-2xl bg-slate-900 px-5 py-3 text-white">
            <span className="text-3xl font-black">{result.score}</span>
            <span className="text-sm font-bold text-slate-300">점</span>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/60 p-5">
            <div className="flex items-center gap-2 text-sm font-extrabold text-emerald-900">
              <Sparkles className="h-4 w-4 text-emerald-600" />
              시너지 포인트
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-emerald-950/90">{result.synergy}</p>
          </div>

          <div className="rounded-2xl border border-rose-200/80 bg-rose-50/60 p-5">
            <div className="flex items-center gap-2 text-sm font-extrabold text-rose-900">
              <AlertTriangle className="h-4 w-4 text-rose-600" />
              갈등 포인트
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-rose-950/90">{result.conflict}</p>
          </div>

          <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/60 p-5">
            <div className="flex items-center gap-2 text-sm font-extrabold text-indigo-900">
              <Lightbulb className="h-4 w-4 text-indigo-600" />
              현실 조언
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-indigo-950/90">{result.advice}</p>
          </div>
        </div>
      </section>

      {/* 1등부터 꼴찌까지 궁합 순위 */}
      <section className="mb-8 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-500" />
            <h2 className="text-lg font-extrabold text-slate-900">
              {typeA} 기준 궁합 순위 (1위 ~ 16위)
            </h2>
          </div>
          <span className="text-xs font-medium text-slate-400">
            유형을 클릭하면 위 결과에 바로 반영됩니다
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {rankings.map((item, idx) => {
            const rank = idx + 1;
            const itemTheme = GROUP_THEME[item.group];
            const isSelected = item.type === typeB;
            const rankBadge =
              rank === 1
                ? 'bg-amber-400 text-slate-900'
                : rank === 2
                  ? 'bg-slate-300 text-slate-900'
                  : rank === 3
                    ? 'bg-amber-700 text-white'
                    : rank === 16
                      ? 'bg-rose-100 text-rose-700'
                      : 'bg-slate-100 text-slate-600';

            return (
              <button
                key={item.type}
                type="button"
                onClick={() => setTypeB(item.type)}
                className={`flex items-center justify-between rounded-2xl border p-3.5 text-left transition ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50 ring-2 ring-slate-900/10'
                    : 'border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50/70'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-black ${rankBadge}`}
                  >
                    {rank}
                  </span>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-black text-slate-900">{item.type}</span>
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${itemTheme.badge}`}>
                        {item.group}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] font-medium text-slate-500">{item.title}</p>
                  </div>
                </div>
                <span className="text-sm font-black text-slate-900">{item.score}점</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 현실 커플 등판 후기란 */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              {typeA} + {typeB} 현실 커플 등판 후기 ({comments.length})
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              이 조합을 실제로 만나본 분들의 별점과 리얼한 후기를 남겨주세요.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3 border-b border-slate-100 pb-6">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <select
              value={authorMbti}
              onChange={(e) => setAuthorMbti(e.target.value as MbtiType)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800"
            >
              {MBTI_LIST.map((m) => (
                <option key={m.type} value={m.type}>{m.type}</option>
              ))}
            </select>
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="rounded-xl border border-amber-200 bg-amber-50/60 px-3 py-2 text-xs font-bold text-amber-800"
            >
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>★ {r}점</option>
              ))}
            </select>
            <input
              type="text"
              placeholder="닉네임"
              maxLength={12}
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
            />
            <input
              type="password"
              placeholder="비번 4자리"
              maxLength={4}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
            />
          </div>

          <div className="flex gap-2">
            <textarea
              rows={2}
              placeholder={`${typeA} × ${typeB} 조합을 실제로 경험해 본 솔직한 후기를 남겨주세요!`}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-slate-400"
            />
            <button
              type="submit"
              className="flex items-center justify-center rounded-xl bg-slate-900 px-4 text-white transition hover:bg-slate-800"
              aria-label="후기 등록"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </form>

        <div className="mt-5 space-y-3">
          {comments.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-400">
              아직 등록된 커플 후기가 없습니다. 첫 번째 후기를 남겨보세요!
            </p>
          ) : (
            comments.map((comment) => {
              const cTheme = GROUP_THEME[MBTI_DATA[comment.authorMbti]?.group ?? 'NT'];
              return (
                <div
                  key={comment.id}
                  className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${cTheme.badge}`}>
                        {comment.authorMbti}
                      </span>
                      <span className="text-xs font-bold text-slate-800">{comment.nickname}</span>
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-amber-600">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        현실 후기
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(comment.id)}
                      className="text-slate-300 transition hover:text-rose-500"
                      aria-label="후기 삭제"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <p className="mt-2 text-sm leading-relaxed text-slate-700">{comment.content}</p>

                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400">
                    <span>{new Date(comment.createdAt).toLocaleDateString('ko-KR')}</span>
                    <button
                      type="button"
                      onClick={() => handleLike(comment.id)}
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
      </section>
    </div>
  );
}
