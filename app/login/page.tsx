'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { BookOpen, ArrowLeft, ShieldCheck, LogIn } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [canRegister, setCanRegister] = useState(false);
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [checking, setChecking] = useState(true);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/auth/register')
      .then((res) => res.json())
      .then((data) => {
        if (data.canRegister) {
          setCanRegister(true);
          setIsRegisterMode(true);
        }
      })
      .finally(() => setChecking(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = isRegisterMode ? '/api/auth/register' : '/api/auth/login';
      const payload = isRegisterMode ? { fullName, email, password } : { email, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Đăng nhập thất bại.');
      } else {
        router.push('/dashboard');
        router.refresh();
      }
    } catch {
      setError('Không thể kết nối đến máy chủ.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Về trang chủ</span>
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <BookOpen className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">
              {isRegisterMode ? 'Khởi tạo Quản trị viên' : 'Giáo viên đăng nhập'}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {isRegisterMode
                ? 'Tài khoản đầu tiên sẽ giữ quyền Quản trị viên (Admin) và khóa đăng ký tự do.'
                : 'Đăng nhập để quản lý lớp học, đề thi và kho học liệu'}
            </p>
          </div>

          {!checking && canRegister && (
            <div className="mb-4 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              <ShieldCheck className="h-5 w-5 shrink-0 text-amber-600" />
              <span>
                Hệ thống chưa có tài khoản nào. Hãy tạo tài khoản Quản trị viên đầu tiên ngay bây giờ.
              </span>
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegisterMode && (
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Họ và tên giáo viên *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="VD: Nguyễn Văn Tâm"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Email *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="giaovien@truong.edu.vn"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Mật khẩu *</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Tối thiểu 6 ký tự"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading || checking}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <LogIn className="h-4 w-4" />
              <span>
                {loading
                  ? 'Đang xử lý...'
                  : isRegisterMode
                  ? 'Tạo tài khoản Quản trị viên'
                  : 'Đăng nhập'}
              </span>
            </button>
          </form>

          {canRegister && (
            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={() => setIsRegisterMode(!isRegisterMode)}
                className="text-xs font-medium text-indigo-600 hover:underline"
              >
                {isRegisterMode ? 'Đã có tài khoản? Chuyển sang đăng nhập' : 'Chưa có tài khoản? Tạo Admin'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
