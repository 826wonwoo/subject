'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, Sparkles, X } from 'lucide-react';
import { MBTI_DATA, MBTI_LIST, MbtiType } from '@/src/data/mbtiData';
import { GROUP_THEME } from '@/src/lib/mbtiTheme';

const STORAGE_KEY = 'mbti_lab_my_mbti';

export function useMyMbti() {
  const [myMbti, setMyMbtiState] = useState<MbtiType | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as MbtiType | null;
    if (saved && MBTI_DATA[saved]) {
      setMyMbtiState(saved);
    }

    const handleSync = () => {
      const updated = localStorage.getItem(STORAGE_KEY) as MbtiType | null;
      setMyMbtiState(updated && MBTI_DATA[updated] ? updated : null);
    };

    window.addEventListener('mbti-updated', handleSync);
    return () => window.removeEventListener('mbti-updated', handleSync);
  }, []);

  const setMyMbti = (type: MbtiType | null) => {
    if (type) {
      localStorage.setItem(STORAGE_KEY, type);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
    setMyMbtiState(type);
    window.dispatchEvent(new Event('mbti-updated'));
  };

  return { myMbti, setMyMbti };
}

export default function Header() {
  const pathname = usePathname();
  const { myMbti, setMyMbti } = useMyMbti();
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems = [
    { label: '16유형 백과', href: '/' },
    { label: '궁합 계산기', href: '/compatibility' },
    { label: 'MBTI 소환 Q&A', href: '/community' },
  ];

  const myProfile = myMbti ? MBTI_DATA[myMbti] : null;
  const myTheme = myProfile ? GROUP_THEME[myProfile.group] : null;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* 좌측 로고 */}
        <Link href="/" className="flex items-center gap-2 font-extrabold tracking-tight text-slate-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 text-white">
            <Sparkles className="h-4 w-4" />
          </span>
          <span className="text-lg">MBTI Lab</span>
        </Link>

        {/* 중앙 메뉴 */}
        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const isActive = item.href === '/' ? pathname === '/' || pathname.startsWith('/mbti') : pathname === item.href;
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-slate-100 text-slate-900'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* 우측 내 MBTI 설정 드롭다운 */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-700 shadow-xs transition hover:border-slate-300 hover:bg-slate-50"
          >
            {myProfile && myTheme ? (
              <>
                <span className={`rounded-full border px-2 py-0.5 text-xs font-bold ${myTheme.badge}`}>
                  {myProfile.type}
                </span>
                <span className="hidden sm:inline text-slate-700">내 MBTI</span>
              </>
            ) : (
              <span>내 MBTI 설정</span>
            )}
            <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>

          {open && (
            <div className="absolute right-0 mt-2 w-72 origin-top-right rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
              <div className="mb-2 flex items-center justify-between px-1">
                <span className="text-xs font-bold text-slate-500">나의 MBTI 선택</span>
                {myMbti && (
                  <button
                    type="button"
                    onClick={() => {
                      setMyMbti(null);
                      setOpen(false);
                    }}
                    className="flex items-center gap-0.5 text-xs font-medium text-slate-400 hover:text-slate-600"
                  >
                    <X className="h-3 w-3" />
                    초기화
                  </button>
                )}
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {MBTI_LIST.map((item) => {
                  const theme = GROUP_THEME[item.group];
                  const selected = myMbti === item.type;
                  return (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => {
                        setMyMbti(item.type);
                        setOpen(false);
                      }}
                      className={`rounded-xl border px-2 py-2 text-xs font-bold transition ${
                        selected
                          ? `${theme.badge} ring-2 ring-slate-900/15`
                          : 'border-slate-100 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {item.type}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
