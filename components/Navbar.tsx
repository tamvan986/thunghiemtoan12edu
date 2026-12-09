'use client';

import Link from 'next/link';
import { BookOpen, GraduationCap, Trophy, FolderOpen, LogIn } from 'lucide-react';

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-bold text-indigo-700">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <BookOpen className="h-5 w-5" />
          </div>
          <span className="text-lg tracking-tight">Toán 12 Edu</span>
        </Link>

        <nav className="flex flex-wrap items-center gap-2 sm:gap-4 text-sm font-medium">
          <Link
            href="/hoc-lieu"
            className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-slate-700 hover:bg-slate-100"
          >
            <FolderOpen className="h-4 w-4 text-indigo-600" />
            <span>Kho học liệu</span>
          </Link>

          <Link
            href="/thi-thu"
            className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-slate-700 hover:bg-slate-100"
          >
            <Trophy className="h-4 w-4 text-amber-500" />
            <span>Thi thử & BXH</span>
          </Link>

          <Link
            href="/vao-thi"
            className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-white hover:bg-emerald-700"
          >
            <GraduationCap className="h-4 w-4" />
            <span>Vào lớp thi</span>
          </Link>

          <Link
            href="/login"
            className="flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-indigo-700 hover:bg-indigo-100"
          >
            <LogIn className="h-4 w-4" />
            <span>Giáo viên</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
