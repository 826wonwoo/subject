'use client';

import { FormEvent, useEffect, useState } from 'react';
import { Crown, Heart, MessageCircle, Plus, Send, Sparkles, Trash2, X } from 'lucide-react';
import { MBTI_DATA, MBTI_LIST, MbtiType } from '@/src/data/mbtiData';
import { GROUP_THEME } from '@/src/lib/mbtiTheme';
import { useMyMbti } from '@/src/components/Header';

interface QnaPost {
  id: number;
  title: string;
  content: string;
  authorMbti: MbtiType;
  targetMbti: MbtiType;
  nickname: string;
  likes: number;
  createdAt: string;
}

interface QnaComment {
  id: number;
  targetKind: string;
  targetId: string;
  authorMbti: MbtiType;
  nickname: string;
  content: string;
  likes: number;
  createdAt: string;
}

export default function CommunityPage() {
  const { myMbti } = useMyMbti();
  const [filterMbti, setFilterMbti] = useState<'ALL' | MbtiType>('ALL');
  const [posts, setPosts] = useState<QnaPost[]>([]);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [authorMbti, setAuthorMbti] = useState<MbtiType>('ENFP');
  const [targetMbti, setTargetMbti] = useState<MbtiType>('ISTP');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');

  const [expandedPostId, setExpandedPostId] = useState<number | null>(null);
  const [postComments, setPostComments] = useState<Record<number, QnaComment[]>>({});
  const [commentAuthorMbti, setCommentAuthorMbti] = useState<MbtiType>('ISTP');
  const [commentNickname, setCommentNickname] = useState('');
  const [commentPassword, setCommentPassword] = useState('');
  const [commentContent, setCommentContent] = useState('');

  useEffect(() => {
    if (myMbti) {
      setAuthorMbti(myMbti);
      setCommentAuthorMbti(myMbti);
    }
  }, [myMbti]);

  const fetchPosts = async (target: 'ALL' | MbtiType) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/qna?targetMbti=${target}`);
      if (res.ok) {
        const data = await res.json();
        setPosts(data.posts ?? []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts(filterMbti);
  }, [filterMbti]);

  const fetchComments = async (postId: number) => {
    const res = await fetch(`/api/comments?targetKind=qna&targetId=${postId}`);
    if (res.ok) {
      const data = await res.json();
      setPostComments((prev) => ({ ...prev, [postId]: data.comments ?? [] }));
    }
  };

  const toggleExpand = (postId: number) => {
    if (expandedPostId === postId) {
      setExpandedPostId(null);
    } else {
      setExpandedPostId(postId);
      fetchComments(postId);
    }
  };

  const handleCreatePost = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim() || !nickname.trim() || password.trim().length !== 4) {
      alert('제목, 본문, 닉네임, 4자리 비밀번호를 모두 입력해 주세요.');
      return;
    }

    const res = await fetch('/api/qna', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: title.trim(),
        content: content.trim(),
        authorMbti,
        targetMbti,
        nickname: nickname.trim(),
        password: password.trim(),
      }),
    });

    if (res.ok) {
      setTitle('');
      setContent('');
      setNickname('');
      setPassword('');
      setShowForm(false);
      fetchPosts(filterMbti);
    } else {
      const err = await res.json();
      alert(err.error || '등록에 실패했습니다.');
    }
  };

  const handleLikePost = async (postId: number) => {
    const res = await fetch(`/api/qna/${postId}`, { method: 'PATCH' });
    if (res.ok) {
      const data = await res.json();
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, likes: data.post.likes } : p))
      );
    }
  };

  const handleDeletePost = async (postId: number) => {
    const input = window.prompt('삭제용 4자리 비밀번호를 입력하세요.');
    if (!input) return;

    const res = await fetch(`/api/qna/${postId}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: input }),
    });

    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p.id !== postId));
    } else {
      const err = await res.json();
      alert(err.error || '삭제에 실패했습니다.');
    }
  };

  const handleCreateComment = async (e: FormEvent, postId: number) => {
    e.preventDefault();
    if (!commentNickname.trim() || commentPassword.trim().length !== 4 || !commentContent.trim()) {
      alert('닉네임, 4자리 비밀번호, 내용을 모두 입력해 주세요.');
      return;
    }

    const res = await fetch('/api/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        targetKind: 'qna',
        targetId: String(postId),
        authorMbti: commentAuthorMbti,
        nickname: commentNickname.trim(),
        password: commentPassword.trim(),
        content: commentContent.trim(),
      }),
    });

    if (res.ok) {
      setCommentNickname('');
      setCommentPassword('');
      setCommentContent('');
      fetchComments(postId);
    } else {
      const err = await res.json();
      alert(err.error || '댓글 등록에 실패했습니다.');
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <section className="mb-8 flex flex-col justify-between gap-4 rounded-3xl border border-slate-200/80 bg-white p-7 shadow-xs sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
            <Sparkles className="h-3.5 w-3.5" />
            MBTI 소환 Q&amp;A
          </div>
          <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            궁금한 MBTI, 직접 소환해서 물어보세요
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            답변을 원하는 대상 MBTI를 지목하면 해당 유형 당사자들이 등판해 코칭해 드립니다.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-slate-800"
        >
          {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showForm ? '작성 닫기' : '질문 올리기'}
        </button>
      </section>

      {showForm && (
        <form
          onSubmit={handleCreatePost}
          className="mb-8 space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <h2 className="text-base font-extrabold text-slate-900">새 소환 질문 작성</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-500">내 MBTI</label>
              <select
                value={authorMbti}
                onChange={(e) => setAuthorMbti(e.target.value as MbtiType)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800"
              >
                {MBTI_LIST.map((m) => (
                  <option key={m.type} value={m.type}>{m.type}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-500">소환할 대상 MBTI</label>
              <select
                value={targetMbti}
                onChange={(e) => setTargetMbti(e.target.value as MbtiType)}
                className="w-full rounded-xl border border-indigo-200 bg-indigo-50/50 px-3 py-2 text-xs font-bold text-indigo-800"
              >
                {MBTI_LIST.map((m) => (
                  <option key={m.type} value={m.type}>{m.type}에게 질문</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-500">닉네임</label>
              <input
                type="text"
                placeholder="닉네임"
                maxLength={12}
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-500">삭제용 비번(4자리)</label>
              <input
                type="password"
                placeholder="4자리"
                maxLength={4}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium"
              />
            </div>
          </div>

          <input
            type="text"
            placeholder="질문 제목을 입력하세요 (예: ISTP 썸남이 카톡을 6시간 만에 보는데 어장인가요?)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold"
          />

          <textarea
            rows={4}
            placeholder="구체적인 상황과 고민을 적어주세요."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
          />

          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-2xl bg-slate-900 px-6 py-2.5 text-sm font-bold text-white hover:bg-slate-800"
            >
              등록하기
            </button>
          </div>
        </form>
      )}

      <div className="mb-6 flex gap-1.5 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => setFilterMbti('ALL')}
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
            filterMbti === 'ALL'
              ? 'bg-slate-900 text-white'
              : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
          }`}
        >
          전체 보기
        </button>
        {MBTI_LIST.map((m) => (
          <button
            key={m.type}
            type="button"
            onClick={() => setFilterMbti(m.type)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              filterMbti === m.type
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {m.type} 소환
          </button>
        ))}
      </div>

      {loading ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-400">
          질문 목록을 불러오는 중입니다...
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-400">
          아직 등록된 질문이 없습니다. 첫 번째 질문을 올려보세요!
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => {
            const targetTheme = GROUP_THEME[MBTI_DATA[post.targetMbti]?.group ?? 'NT'];
            const authorTheme = GROUP_THEME[MBTI_DATA[post.authorMbti]?.group ?? 'NF'];
            const isExpanded = expandedPostId === post.id;
            const list = postComments[post.id] ?? [];

            return (
              <article
                key={post.id}
                className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-extrabold ${targetTheme.badge}`}>
                      To. {post.targetMbti}
                    </span>
                    <span className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${authorTheme.badge}`}>
                      질문자 {post.authorMbti}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">{post.nickname}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeletePost(post.id)}
                    className="text-slate-300 transition hover:text-rose-500"
                    aria-label="질문 삭제"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <h3 className="mt-3 text-lg font-extrabold text-slate-900">{post.title}</h3>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                  {post.content}
                </p>

                <div className="mt-4 flex items-center gap-3 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => handleLikePost(post.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-100"
                  >
                    <Heart className="h-3.5 w-3.5" />
                    공감 {post.likes}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleExpand(post.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-200/70"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    {isExpanded ? '댓글 닫기' : '당사자 답변 보기'}
                  </button>
                </div>

                {isExpanded && (
                  <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                    <form onSubmit={(e) => handleCreateComment(e, post.id)} className="space-y-2">
                      <div className="grid grid-cols-3 gap-2">
                        <select
                          value={commentAuthorMbti}
                          onChange={(e) => setCommentAuthorMbti(e.target.value as MbtiType)}
                          className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold"
                        >
                          {MBTI_LIST.map((m) => (
                            <option key={m.type} value={m.type}>{m.type}</option>
                          ))}
                        </select>
                        <input
                          type="text"
                          placeholder="닉네임"
                          maxLength={12}
                          value={commentNickname}
                          onChange={(e) => setCommentNickname(e.target.value)}
                          className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="password"
                          placeholder="비번 4자리"
                          maxLength={4}
                          value={commentPassword}
                          onChange={(e) => setCommentPassword(e.target.value)}
                          className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder={`${post.targetMbti} 당사자라면 등판해서 답변해 주세요!`}
                          value={commentContent}
                          onChange={(e) => setCommentContent(e.target.value)}
                          className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                        />
                        <button
                          type="submit"
                          className="rounded-xl bg-slate-900 px-3.5 text-white hover:bg-slate-800"
                        >
                          <Send className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </form>

                    <div className="mt-4 space-y-2.5">
                      {list.length === 0 ? (
                        <p className="py-3 text-center text-xs text-slate-400">
                          아직 답변이 없습니다. 첫 번째로 등판해 보세요!
                        </p>
                      ) : (
                        list.map((c) => {
                          const isTargetOwner = c.authorMbti === post.targetMbti;
                          const cTheme = GROUP_THEME[MBTI_DATA[c.authorMbti]?.group ?? 'NT'];
                          return (
                            <div
                              key={c.id}
                              className={`rounded-xl border p-3 ${
                                isTargetOwner
                                  ? 'border-amber-200 bg-amber-50/60'
                                  : 'border-slate-200/70 bg-white'
                              }`}
                            >
                              <div className="flex items-center gap-1.5">
                                <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${cTheme.badge}`}>
                                  {c.authorMbti}
                                </span>
                                {isTargetOwner && (
                                  <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-200 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
                                    <Crown className="h-3 w-3" />
                                    당사자 등판
                                  </span>
                                )}
                                <span className="text-xs font-bold text-slate-800">{c.nickname}</span>
                              </div>
                              <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                                {c.content}
                              </p>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
