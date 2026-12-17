'use client';

import { useCallback, useEffect, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import {
  AlertCircle,
  Check,
  LoaderCircle,
  LogOut,
  LockKeyhole,
  MessageSquareText,
  Plus,
  ShieldCheck,
  ThumbsUp,
  Trash2,
} from 'lucide-react';

interface AdminPost {
  id: number;
  kind: 'qna' | 'lounge';
  category: string;
  title: string;
  content: string;
  nickname: string;
  authorMbti: string | null;
  targetMbti?: string | null;
  createdAt: string;
}

interface AdminComment {
  id: number;
  targetKind: string;
  targetId: string;
  content: string;
  nickname: string;
  authorMbti: string;
  createdAt: string;
}

interface AdminOverview {
  posts: AdminPost[];
  comments: AdminComment[];
  postCount: number;
  commentCount: number;
  voteCount: number;
}

type ContentTab = 'posts' | 'comments';

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

async function responseError(response: Response, fallback: string) {
  const body = await response.json().catch(() => null);
  return typeof body?.error === 'string' ? body.error : fallback;
}

export default function AdminPage() {
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState<ContentTab>('posts');
  const [optionA, setOptionA] = useState('');
  const [optionB, setOptionB] = useState('');
  const [deletingKey, setDeletingKey] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/overview', { cache: 'no-store' });
      if (response.status === 401) {
        setAuthorized(false);
        return;
      }
      if (!response.ok) throw new Error(await responseError(response, '운영 데이터를 불러오지 못했습니다.'));

      const data = (await response.json()) as AdminOverview;
      setOverview(data);
      setAuthorized(true);
      setError('');
    } catch (loadError) {
      setAuthorized(false);
      setError(loadError instanceof Error ? loadError.message : '운영 데이터를 불러오지 못했습니다.');
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (!response.ok) throw new Error(await responseError(response, '로그인하지 못했습니다.'));
      setPassword('');
      await loadOverview();
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : '로그인하지 못했습니다.');
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' }).catch(() => null);
    setAuthorized(false);
    setOverview(null);
    setNotice('');
  };

  const handleCreateTopic = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch('/api/admin/topics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ optionA, optionB }),
      });
      if (!response.ok) throw new Error(await responseError(response, '토론 주제를 등록하지 못했습니다.'));
      setOptionA('');
      setOptionB('');
      setNotice('새 토론 주제를 등록했습니다.');
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : '토론 주제를 등록하지 못했습니다.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeletePost = async (post: AdminPost) => {
    if (!window.confirm(`“${post.title}” 게시글과 연결된 댓글을 강제 삭제할까요?`)) return;
    setDeletingKey(`${post.kind}-${post.id}`);
    setError('');
    try {
      const endpoint = post.kind === 'lounge' ? 'lounge-posts' : 'posts';
      const response = await fetch(`/api/admin/${endpoint}/${post.id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error(await responseError(response, '게시글을 삭제하지 못했습니다.'));
      await loadOverview();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : '게시글을 삭제하지 못했습니다.');
    } finally {
      setDeletingKey(null);
    }
  };

  const handleDeleteComment = async (comment: AdminComment) => {
    if (!window.confirm('이 댓글을 강제 삭제할까요?')) return;
    setDeletingKey(`comment-${comment.id}`);
    setError('');
    try {
      const response = await fetch(`/api/admin/comments/${comment.id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error(await responseError(response, '댓글을 삭제하지 못했습니다.'));
      await loadOverview();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : '댓글을 삭제하지 못했습니다.');
    } finally {
      setDeletingKey(null);
    }
  };

  if (checking) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-6xl items-center justify-center px-4">
        <div className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500">
          <LoaderCircle className="h-4 w-4 animate-spin" /> 관리자 정보를 확인하고 있습니다.
        </div>
      </div>
    );
  }

  if (!authorized || !overview) {
    return (
      <div className="mx-auto flex min-h-[72vh] max-w-6xl items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <div className="mt-6 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">MBTI Lab</p>
            <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-900">운영자 로그인</h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">관리자 비밀번호를 입력하면 운영 도구를 사용할 수 있습니다.</p>
          </div>

          {error && (
            <div role="alert" className="mt-6 flex gap-2 rounded-xl border border-rose-100 bg-rose-50 px-3.5 py-3 text-sm font-medium text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-7 space-y-4">
            <label htmlFor="admin-password" className="block text-sm font-bold text-slate-700">관리자 비밀번호</label>
            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3 text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                placeholder="비밀번호 입력"
              />
            </div>
            <button
              type="submit"
              disabled={busy || !password}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <LockKeyhole className="h-4 w-4" />}
              관리자 페이지 열기
            </button>
          </form>
          <p className="mt-5 text-center text-xs text-slate-400">인증 상태는 이 브라우저에서만 유지됩니다.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
            <ShieldCheck className="h-3.5 w-3.5" /> 운영 도구
          </div>
          <h1 className="mt-3 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">관리자 대시보드</h1>
          <p className="mt-1 text-sm text-slate-500">커뮤니티 콘텐츠와 밸런스 토론 주제를 관리합니다.</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
        >
          <LogOut className="h-4 w-4" /> 로그아웃
        </button>
      </div>

      {error && (
        <div role="alert" className="mb-5 flex items-start gap-2 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> <span>{error}</span>
        </div>
      )}
      {notice && (
        <div role="status" className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
          <Check className="h-4 w-4" /> {notice}
        </div>
      )}

      <section aria-label="누적 현황" className="mb-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SummaryCard icon={<MessageSquareText className="h-5 w-5" />} label="전체 게시글" value={overview.postCount} tone="indigo" />
        <SummaryCard icon={<MessageSquareText className="h-5 w-5" />} label="전체 댓글" value={overview.commentCount} tone="amber" />
        <SummaryCard icon={<ThumbsUp className="h-5 w-5" />} label="누적 투표" value={overview.voteCount} tone="emerald" />
      </section>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.65fr)]">
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
            <div>
              <h2 className="font-extrabold text-slate-900">게시글·댓글 관리</h2>
              <p className="mt-0.5 text-xs text-slate-500">최신순으로 전체 내용을 확인하고 강제 삭제할 수 있습니다.</p>
            </div>
            <div className="flex rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setActiveTab('posts')}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${activeTab === 'posts' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-700'}`}
              >
                게시글 {overview.postCount}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('comments')}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${activeTab === 'comments' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-700'}`}
              >
                댓글 {overview.commentCount}
              </button>
            </div>
          </div>

          <div className="max-h-[720px] divide-y divide-slate-100 overflow-y-auto">
            {activeTab === 'posts' ? (
              overview.posts.length ? overview.posts.map((post) => (
                <article key={`${post.kind}-${post.id}`} className="px-5 py-4 sm:px-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${post.kind === 'lounge' ? 'bg-violet-50 text-violet-700' : 'bg-indigo-50 text-indigo-700'}`}>{post.category}</span>
                        <span className="text-xs font-bold text-slate-600">{post.nickname}{post.authorMbti ? ` · ${post.authorMbti}` : ''}{post.kind === 'qna' && post.targetMbti ? ` → ${post.targetMbti}` : ''}</span>
                        <time className="text-[11px] text-slate-400">{formatDate(post.createdAt)}</time>
                      </div>
                      <h3 className="mt-2 break-words text-sm font-extrabold text-slate-900">{post.title}</h3>
                      <p className="mt-1 whitespace-pre-wrap break-words text-xs leading-relaxed text-slate-600">{post.content}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleDeletePost(post)}
                      disabled={deletingKey === `${post.kind}-${post.id}`}
                      aria-label={`${post.title} 게시글 강제 삭제`}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-rose-100 px-2.5 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                    >
                      {deletingKey === `${post.kind}-${post.id}` ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                      삭제
                    </button>
                  </div>
                </article>
              )) : <EmptyList label="등록된 게시글이 없습니다." />
            ) : (
              overview.comments.length ? overview.comments.map((comment) => (
                <article key={comment.id} className="px-5 py-4 sm:px-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-extrabold text-amber-700">{comment.targetKind === 'qna' ? `Q&A #${comment.targetId}` : `MBTI ${comment.targetId}`}</span>
                        <span className="text-xs font-bold text-slate-600">{comment.nickname} · {comment.authorMbti}</span>
                        <time className="text-[11px] text-slate-400">{formatDate(comment.createdAt)}</time>
                      </div>
                      <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">{comment.content}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleDeleteComment(comment)}
                      disabled={deletingKey === `comment-${comment.id}`}
                      aria-label="댓글 강제 삭제"
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-rose-100 px-2.5 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                    >
                      {deletingKey === `comment-${comment.id}` ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                      삭제
                    </button>
                  </div>
                </article>
              )) : <EmptyList label="등록된 댓글이 없습니다." />
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
            <Plus className="h-5 w-5" />
          </div>
          <h2 className="mt-4 font-extrabold text-slate-900">밸런스 토론 주제 등록</h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">두 선택지를 입력해 새로운 A vs B 주제를 추가합니다.</p>

          <form onSubmit={handleCreateTopic} className="mt-5 space-y-4">
            <div>
              <label htmlFor="topic-option-a" className="mb-1.5 block text-xs font-bold text-slate-600">선택지 A</label>
              <input
                id="topic-option-a"
                value={optionA}
                onChange={(event) => setOptionA(event.target.value)}
                maxLength={120}
                required
                placeholder="예: 계획적인 데이트"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm outline-none transition focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
              />
            </div>
            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-[11px] font-black tracking-widest text-slate-400">VS</span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>
            <div>
              <label htmlFor="topic-option-b" className="mb-1.5 block text-xs font-bold text-slate-600">선택지 B</label>
              <input
                id="topic-option-b"
                value={optionB}
                onChange={(event) => setOptionB(event.target.value)}
                maxLength={120}
                required
                placeholder="예: 즉흥적인 데이트"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm outline-none transition focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
              />
            </div>
            <button
              type="submit"
              disabled={busy || !optionA.trim() || !optionB.trim()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violet-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              주제 등록하기
            </button>
          </form>
          <p className="mt-4 rounded-xl bg-slate-50 px-3.5 py-3 text-[11px] leading-relaxed text-slate-500">
            새로 추가한 주제는 데이터베이스에 저장됩니다. 처음 사용하기 전에 DB 스키마를 한 번 반영해야 합니다.
          </p>
        </section>
      </div>
    </div>
  );
}

function SummaryCard({
  icon,
  label,
  value,
  tone,
}: {
  icon: ReactNode;
  label: string;
  value: number;
  tone: 'indigo' | 'amber' | 'emerald';
}) {
  const toneClass = {
    indigo: 'bg-indigo-50 text-indigo-700',
    amber: 'bg-amber-50 text-amber-700',
    emerald: 'bg-emerald-50 text-emerald-700',
  }[tone];

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${toneClass}`}>{icon}</div>
      <div>
        <p className="text-xs font-bold text-slate-500">{label}</p>
        <p className="mt-0.5 text-2xl font-black tracking-tight text-slate-900">{value.toLocaleString('ko-KR')}</p>
      </div>
    </div>
  );
}

function EmptyList({ label }: { label: string }) {
  return <div className="px-6 py-14 text-center text-sm font-medium text-slate-400">{label}</div>;
}
