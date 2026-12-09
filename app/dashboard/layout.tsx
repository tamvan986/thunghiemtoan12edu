import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getSessionUser } from '@/lib/auth';
import {
  LayoutDashboard,
  FileSpreadsheet,
  Users,
  Send,
  FolderOpen,
  UserPlus,
  Settings,
  BookOpen,
} from 'lucide-react';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  const navItems = [
    { href: '/dashboard', label: 'Tổng quan', icon: LayoutDashboard },
    { href: '/dashboard/de-thi', label: 'Kho đề thi', icon: FileSpreadsheet },
    { href: '/dashboard/lop-hoc', label: 'Lớp & Học sinh', icon: Users },
    { href: '/dashboard/giao-de', label: 'Giao đề & Phòng thi', icon: Send },
    { href: '/dashboard/hoc-lieu', label: 'Kho học liệu', icon: FolderOpen },
    ...(user.role === 'admin'
      ? [{ href: '/dashboard/giao-vien', label: 'Tài khoản GV', icon: UserPlus }]
      : []),
    { href: '/dashboard/cai-dat', label: 'Cài đặt AI', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link href="/dashboard" className="flex items-center gap-2 font-bold text-indigo-700">
            <BookOpen className="h-5 w-5" />
            <span>Toán 12 Edu — Giáo viên</span>
          </Link>

          <div className="flex items-center gap-3 text-xs sm:text-sm">
            <span className="font-medium text-slate-700">
              {user.fullName}{' '}
              <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-xs font-bold text-indigo-700">
                {user.role === 'admin' ? 'Admin' : 'GV'}
              </span>
            </span>
            <form action="/api/auth/logout" method="POST">
              <button
                type="submit"
                className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
              >
                Đăng xuất
              </button>
            </form>
          </div>
        </div>

        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}
