'use client';

import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowDownUp,
  Heart,
  LoaderCircle,
  MessageCircle,
  MessageSquare,
  Plus,
  Send,
  Sparkles,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react';
import { MBTI_LIST, MbtiType } from '@/src/data/mbtiData';
import { useMyMbti } from '@/src/components/Header';

const CATEGORIES = ['전체', '유형 토론', '연애·썸', '경험담', '잡담·밈'] as const;
type LoungeCategory = (typeof CATEGORIES)[number];
type SortOrder = 'latest' | 'popular';

interface LoungePost {
  id: number;
  category: Exclude<LoungeCategory, '전체'>;
  title: string;
  content: string;
  authorMbti: MbtiType | null;
  nickname: string;
  likes: number;
  commentCount: number;
  createdAt: string;
}

interface LoungeComment {
  id: number;
  authorMbti: MbtiType;
  nickname: string;
  content: string;
  likes: number;
  createdAt: string;
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat('ko-KR', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(date);
}

async function getError(response: Response, fallback: string) {
  const body = await response.json().catch(() => null);
  return typeof body?.error === 'string' ? body.error : fallback;
}

export default function LoungePage() {
  const { myMbti } = useMyMbti();
  const [posts, setPosts] = useState<LoungePost[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<LoungeCategory>('전체');
  const [postCategory, setPostCategory] = useState<Exclude<LoungeCategory, '전체'>>('유형 토론');
  const [sort, setSort] = useState<SortOrder>('latest');
  const [showForm, setShowForm] = useState(false);
  const [expandedPostId, setExpandedPostId] = useState<number | null>(null);
  const [postComments, setPostComments] = useState<Record<number, LoungeComment[]>>({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [busyPostId, setBusyPostId] = useState<number | null>(null);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [authorMbti, setAuthorMbti] = useState<MbtiType | ''>('');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');

  const [commentAuthorMbti, setCommentAuthorMbti] = useState<MbtiType>('ENFP');
  const [commentNickname, setCommentNickname] = useState('');
  const [commentPassword, setCommentPassword] = useState('');
  const [commentContent, setCommentContent] = useState('');

  useEffect(() => {
    if (myMbti) {
      setAuthorMbti((current) => current || myMbti);
      setCommentAuthorMbti(myMbti);
    }
  }, [myMbti]);

  useEffect(() => {
    let cancelled = false;
    const loadPosts = async () => {
      setLoading(true);
      setError('');
      try {
        const params = new URLSearchParams({ category, sort });
        const response = await fetch(`/api/lounge?${params.toString()}`, { cache: 'no-store' });
        if (!response.ok) throw new Error(await getError(response, '게시글을 불러오지 못했습니다.'));
        const data = await response.json();
        if (!cancelled) setPosts(data.posts ?? []);
      } catch (loadError) {
        if (!cancelled) setError(loadError instanceof Error ? loadError.message : '게시글을 불러오지 못했습니다.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadPosts();
    return () => {
      cancelled = true;
    };
  }, [category, sort]);

  const refreshPosts = async () => {
    const params = new URLSearchParams({ category, sort });
    const response = await fetch(`/api/lounge?${params.toString()}`, { cache: 'no-store' });
    if (!response.ok) throw new Error(await getError(response, '게시글을 새로고침하지 못했습니다.'));
    const data = await response.json();
    setPosts(data.posts ?? []);
  };

  const fetchComments = async (postId: number) => {
    const response = await fetch(`/api/comments?targetKind=lounge&targetId=${postId}`, { cache: 'no-store' });
    if (response.ok) {
      const data = await response.json();
      setPostComments((previous) => ({ ...previous, [postId]: data.comments ?? [] }));
    }
  };

  const toggleComments = (postId: number) => {
    if (expandedPostId === postId) {
      setExpandedPostId(null);
      return;
    }
    setExpandedPostId(postId);
    void fetchComments(postId);
  };

  const handleCreatePost = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const response = await fetch('/api/lounge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category: postCategory, title, content, authorMbti, nickname, password }),
      });
      if (!response.ok) throw new Error(await getError(response, '게시글을 등록하지 못했습니다.'));
      setTitle('');
      setContent('');
      setNickname('');
      setPassword('');
      setShowForm(false);
      await refreshPosts();
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : '게시글을 등록하지 못했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLike = async (postId: number) => {
    setBusyPostId(postId);
    try {
      const response = await fetch(`/api/lounge/${postId}`, { method: 'PATCH' });
      if (!response.ok) throw new Error(await getError(response, '공감 처리에 실패했습니다.'));
      const data = await response.json();
      setPosts((previous) => previous.map((post) => post.id === postId ? { ...post, likes: data.post.likes } : post));
      if (sort === 'popular') await refreshPosts();
    } catch (likeError) {
      setError(likeError instanceof Error ? likeError.message : '공감 처리에 실패했습니다.');
    } finally {
      setBusyPostId(null);
    }
  };

  const handleDeletePost = async (post: LoungePost) => {
    const deletePassword = window.prompt('게시글을 작성할 때 입력한 4자리 비밀번호를 입력하세요.');
    if (!deletePassword) return;
    setBusyPostId(post.id);
    try {
      const response = await fetch(`/api/lounge/${post.id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: deletePassword }),
      });
      if (!response.ok) throw new Error(await getError(response, '게시글 삭제에 실패했습니다.'));
      setPostComments((previous) => {
        const next = { ...previous };
        delete next[post.id];
        return next;
      });
      await refreshPosts();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : '게시글 삭제에 실패했습니다.');
    } finally {
      setBusyPostId(null);
    }
  };

  const handleCreateComment = async (event: FormEvent<HTMLFormElement>, postId: number) => {
    event.preventDefault();
    if (!commentNickname.trim() || !/^\d{4}$/.test(commentPassword) || !commentContent.trim()) {
      setError('댓글 작성에는 닉네임, 4자리 숫자 비밀번호, 내용이 필요합니다.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const response = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetKind: 'lounge',
          targetId: String(postId),
          authorMbti: commentAuthorMbti,
          nickname: commentNickname.trim(),
          password: commentPassword,
          content: commentContent.trim(),
        }),
      });
      if (!response.ok) throw new Error(await getError(response, '댓글을 등록하지 못했습니다.'));
      setCommentNickname('');
      setCommentPassword('');
      setCommentContent('');
      await Promise.all([fetchComments(postId), refreshPosts()]);
    } catch (commentError) {
      setError(commentError instanceof Error ? commentError.message : '댓글을 등록하지 못했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLikeComment = async (commentId: number, postId: number) => {
    const response = await fetch('/api/comments', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: commentId }),
    });
    if (response.ok) {
      await Promise.all([fetchComments(postId), refreshPosts()]);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <section className="mb-7 flex flex-col justify-between gap-4 rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-violet-50 p-6 shadow-xs sm:flex-row sm:items-end sm:p-8">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-700">
            <Sparkles className="h-3.5 w-3.5" /> MBTI COMMUNITY
          </div>
          <h1 className="mt-3 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">MBTI 라운지</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            유형 이야기, 연애 경험, 가벼운 밈까지 편하게 나눠요. 서로의 MBTI가 다르다는 이유로 단정 짓지 않고 이야기해 주세요.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((previous) => !previous)}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
        >
          {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showForm ? '작성 닫기' : '글쓰기'}
        </button>
      </section>

      {showForm && (
        <form onSubmit={handleCreatePost} className="mb-7 space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-indigo-600" />
            <h2 className="font-extrabold text-slate-900">새 글 작성</h2>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="lounge-category" className="mb-1.5 block text-xs font-bold text-slate-600">분류</label>
              <select
                id="lounge-category"
                value={postCategory}
                onChange={(event) => setPostCategory(event.target.value as Exclude<LoungeCategory, '전체'>)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-800"
              >
                {CATEGORIES.filter((item) => item !== '전체').map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="lounge-mbti" className="mb-1.5 block text-xs font-bold text-slate-600">내 MBTI <span className="font-medium text-slate-400">선택</span></label>
              <select
                id="lounge-mbti"
                value={authorMbti}
                onChange={(event) => setAuthorMbti(event.target.value as MbtiType | '')}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-800"
              >
                <option value="">표시 안 함</option>
                {MBTI_LIST.map((item) => <option key={item.type} value={item.type}>{item.type}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="lounge-nickname" className="mb-1.5 block text-xs font-bold text-slate-600">닉네임</label>
              <input
                id="lounge-nickname"
                value={nickname}
                onChange={(event) => setNickname(event.target.value)}
                maxLength={12}
                required
                placeholder="최대 12자"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:bg-white"
              />
            </div>
          </div>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={100}
            required
            placeholder="제목을 입력하세요"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold outline-none focus:border-indigo-400 focus:bg-white"
          />
          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            maxLength={4000}
            rows={5}
            required
            placeholder="MBTI 이야기나 경험을 자유롭게 적어주세요."
            className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-relaxed outline-none focus:border-indigo-400 focus:bg-white"
          />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="w-full sm:max-w-xs">
              <label htmlFor="lounge-password" className="mb-1.5 block text-xs font-bold text-slate-600">삭제용 비밀번호</label>
              <input
                id="lounge-password"
                type="password"
                inputMode="numeric"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value.replace(/\D/g, '').slice(0, 4))}
                maxLength={4}
                required
                placeholder="숫자 4자리"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:bg-white"
              />
            </div>
            <button
              type="submit"
              disabled={submitting || !title.trim() || !content.trim() || !nickname.trim() || password.length !== 4}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              게시글 등록
            </button>
          </div>
          <p className="text-[11px] text-slate-400">비밀번호는 글 삭제 때만 확인하며, 저장할 때 해시 처리됩니다.</p>
        </form>
      )}

      {error && <p role="alert" className="mb-5 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</p>}

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-bold transition ${category === item ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}
            >
              {item}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setSort((previous) => previous === 'latest' ? 'popular' : 'latest')}
          className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-50 sm:self-auto"
        >
          <ArrowDownUp className="h-3.5 w-3.5" /> {sort === 'latest' ? '최신순' : '인기순'}
        </button>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white p-12 text-sm font-semibold text-slate-400">
            <LoaderCircle className="h-4 w-4 animate-spin" /> 라운지를 불러오는 중입니다.
          </div>
        ) : posts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600"><MessageSquare className="h-5 w-5" /></div>
            <p className="mt-4 font-extrabold text-slate-800">아직 글이 없어요</p>
            <p className="mt-1 text-sm text-slate-500">첫 번째 MBTI 라운지 이야기를 시작해 보세요.</p>
          </div>
        ) : posts.map((post) => (
          <article key={post.id} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-extrabold text-indigo-700">{post.category}</span>
              {post.authorMbti && <span className="rounded-full border border-violet-200 bg-violet-50 px-2 py-0.5 text-[10px] font-bold text-violet-700">{post.authorMbti}</span>}
              <span className="text-xs font-semibold text-slate-600">{post.nickname}</span>
              <time className="text-[11px] text-slate-400">{formatDate(post.createdAt)}</time>
            </div>
            <h2 className="mt-3 break-words text-base font-extrabold text-slate-900 sm:text-lg">{post.title}</h2>
            <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">{post.content}</p>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => void handleLike(post.id)}
                disabled={busyPostId === post.id}
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
              >
                <Heart className="h-3.5 w-3.5" /> 공감 {post.likes}
              </button>
              <button
                type="button"
                onClick={() => toggleComments(post.id)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-200"
              >
                <MessageCircle className="h-3.5 w-3.5" /> {expandedPostId === post.id ? '댓글 닫기' : `댓글 ${post.commentCount}`}
              </button>
              <button
                type="button"
                onClick={() => void handleDeletePost(post)}
                disabled={busyPostId === post.id}
                className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" /> 내 글 삭제
              </button>
            </div>

            {expandedPostId === post.id && (
              <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                <form onSubmit={(event) => void handleCreateComment(event, post.id)} className="space-y-2.5">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <select
                      value={commentAuthorMbti}
                      onChange={(event) => setCommentAuthorMbti(event.target.value as MbtiType)}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700"
                    >
                      {MBTI_LIST.map((item) => <option key={item.type} value={item.type}>{item.type}</option>)}
                    </select>
                    <input
                      value={commentNickname}
                      onChange={(event) => setCommentNickname(event.target.value)}
                      maxLength={12}
                      required
                      placeholder="닉네임"
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-300"
                    />
                    <input
                      type="password"
                      inputMode="numeric"
                      value={commentPassword}
                      onChange={(event) => setCommentPassword(event.target.value.replace(/\D/g, '').slice(0, 4))}
                      maxLength={4}
                      required
                      placeholder="삭제용 숫자 4자리"
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-300"
                    />
                  </div>
                  <div className="flex gap-2">
                    <input
                      value={commentContent}
                      onChange={(event) => setCommentContent(event.target.value)}
                      maxLength={1000}
                      required
                      placeholder="댓글을 남겨보세요"
                      className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-indigo-300"
                    />
                    <button type="submit" disabled={submitting || commentPassword.length !== 4} aria-label="댓글 등록" className="rounded-xl bg-slate-900 px-3.5 text-white transition hover:bg-slate-700 disabled:opacity-50">
                      {submitting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    </button>
                  </div>
                </form>

                <div className="mt-4 space-y-2">
                  {(postComments[post.id] ?? []).length === 0 ? (
                    <p className="py-3 text-center text-xs text-slate-400">아직 댓글이 없습니다.</p>
                  ) : (postComments[post.id] ?? []).map((comment) => (
                    <div key={comment.id} className="rounded-xl border border-slate-100 bg-white p-3">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-violet-50 px-2 py-0.5 text-[10px] font-bold text-violet-700">{comment.authorMbti}</span>
                        <span className="text-xs font-bold text-slate-700">{comment.nickname}</span>
                        <time className="text-[10px] text-slate-400">{formatDate(comment.createdAt)}</time>
                      </div>
                      <p className="mt-1.5 whitespace-pre-wrap break-words text-xs leading-relaxed text-slate-700">{comment.content}</p>
                      <button type="button" onClick={() => void handleLikeComment(comment.id, post.id)} className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-slate-400 transition hover:text-rose-600">
                        <ThumbsUp className="h-3 w-3" /> {comment.likes}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
