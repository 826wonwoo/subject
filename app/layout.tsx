import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/src/components/Header";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MBTI Lab | 16유형 연애·성향 백과사전",
  description:
    "16가지 MBTI 연애 스타일, 상황별 속마음과 공략법, 당사자 등판 커뮤니티",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F9FAFB] text-slate-900">
        <Suspense fallback={<div className="h-16 border-b border-slate-200/80 bg-white" />}>
          <Header />
        </Suspense>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-slate-200/80 bg-white py-6 text-center text-xs font-medium text-slate-400">
          <div className="flex items-center justify-center gap-2">
            <span>powered by Wonwoo Jang</span>
            <span aria-hidden="true">·</span>
            <Link href="/admin" className="transition hover:text-slate-700">
              관리자
            </Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
