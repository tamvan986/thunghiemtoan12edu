import Link from 'next/link';
import { getSessionUser } from '@/lib/auth';
import { sql } from '@/lib/db';
import { FileSpreadsheet, Users, Send, FolderOpen } from 'lucide-react';

export default async function DashboardOverviewPage() {
  const user = await getSessionUser();
  if (!user) return null;

  const [examCount, classCount, assignCount, matCount] = await Promise.all([
    sql`SELECT COUNT(*)::int AS total FROM exams WHERE teacher_id = ${user.id}`,
    sql`SELECT COUNT(*)::int AS total FROM classes WHERE teacher_id = ${user.id}`,
    sql`SELECT COUNT(*)::int AS total FROM assignments WHERE teacher_id = ${user.id}`,
    sql`SELECT COUNT(*)::int AS total FROM materials WHERE teacher_id = ${user.id}`,
  ]);

  const stats = [
    {
      label: 'Đề thi của tôi',
      value: examCount[0]?.total || 0,
      href: '/dashboard/de-thi',
      icon: FileSpreadsheet,
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Lớp học đang quản lý',
      value: classCount[0]?.total || 0,
      href: '/dashboard/lop-hoc',
      icon: Users,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Phòng thi đã giao',
      value: assignCount[0]?.total || 0,
      href: '/dashboard/giao-de',
      icon: Send,
      color: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Học liệu đã tải lên',
      value: matCount[0]?.total || 0,
      href: '/dashboard/hoc-lieu',
      icon: FolderOpen,
      color: 'bg-purple-50 text-purple-600',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Xin chào, {user.fullName}!</h1>
        <p className="text-sm text-slate-500">
          Quản lý đề thi Toán 12, danh sách học sinh và theo dõi kết quả kiểm tra trực tuyến.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((st) => {
          const Icon = st.icon;
          return (
            <Link
              key={st.label}
              href={st.href}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-indigo-300 transition"
            >
              <div className={`mb-3 inline-flex rounded-xl p-2.5 ${st.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="text-3xl font-extrabold text-slate-900">{st.value}</div>
              <div className="mt-1 text-sm font-medium text-slate-600">{st.label}</div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
