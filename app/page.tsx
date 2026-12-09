import Link from 'next/link';
import Navbar from '@/components/Navbar';
import {
  GraduationCap,
  LogIn,
  CheckCircle2,
  FolderOpen,
  Trophy,
  Sparkles,
  Clock,
} from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        <section className="bg-gradient-to-b from-indigo-50 via-white to-slate-50 py-14 sm:py-20 px-4">
          <div className="mx-auto max-w-4xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3.5 py-1 text-xs font-semibold text-indigo-700 mb-4">
              <Sparkles className="h-3.5 w-3.5" />
              Chuẩn định dạng đề thi Toán 12 mới của Bộ GD&ĐT
            </span>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
              Kho Học Liệu & Thi Trực Tuyến{' '}
              <span className="text-indigo-600">Toán Lớp 12</span>
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-base sm:text-lg text-slate-600">
              Nền tảng hỗ trợ giáo viên quản lý lớp học, biên soạn đề thi tích hợp LaTeX & AI Gemini,
              và tổ chức kiểm tra trực tuyến mượt mà trên cả máy tính lẫn điện thoại.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/vao-thi"
                className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-7 py-4 text-base font-bold text-white shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 transition"
              >
                <GraduationCap className="h-5 w-5" />
                <span>Vào lớp thi (Nhập mã PIN)</span>
              </Link>

              <Link
                href="/login"
                className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl border-2 border-indigo-600 bg-white px-7 py-4 text-base font-bold text-indigo-700 hover:bg-indigo-50 transition"
              >
                <LogIn className="h-5 w-5" />
                <span>Giáo viên đăng nhập</span>
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Chấm điểm 3 phần tự động</h3>
              <p className="mt-2 text-sm text-slate-600">
                Hỗ trợ đầy đủ Trắc nghiệm 4 lựa chọn, Đúng/Sai tính điểm lũy tiến (0,1 - 0,25 - 0,5 - 1,0đ) và Trả lời ngắn kèm lời giải chi tiết.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                <Clock className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Vào thi siêu tốc bằng mã PIN</h3>
              <p className="mt-2 text-sm text-slate-600">
                Học sinh không cần tạo tài khoản phức tạp: chỉ cần nhập mã PIN lớp, chọn đúng tên mình trong danh sách và bắt đầu làm bài.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                <FolderOpen className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Kho học liệu & Thi thử mở</h3>
              <p className="mt-2 text-sm text-slate-600">
                Truy cập kho chuyên đề công khai miễn phí và thử sức với các đề thi thử Toán 12 có bảng xếp hạng trực tuyến.
              </p>
              <div className="mt-4 flex gap-3 text-xs font-semibold">
                <Link href="/hoc-lieu" className="text-indigo-600 hover:underline">
                  Xem học liệu &rarr;
                </Link>
                <Link href="/thi-thu" className="text-amber-600 hover:underline flex items-center gap-1">
                  <Trophy className="h-3.5 w-3.5" /> Thi thử ngay &rarr;
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
