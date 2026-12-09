'use client';

import React, { useEffect, useState } from 'react';
import { UserPlus, Trash2 } from 'lucide-react';

interface TeacherRow {
  id: string;
  email: string;
  full_name: string;
  role: 'admin' | 'teacher';
  created_at: string;
}

export default function ManageTeachersPage() {
  const [teachers, setTeachers] = useState<TeacherRow[]>([]);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const loadTeachers = async () => {
    const res = await fetch('/api/teachers');
    const data = await res.json();
    if (res.ok) setTeachers(data.teachers || []);
  };

  useEffect(() => {
    loadTeachers();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/teachers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName, email, password, role: 'teacher' }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Lỗi tạo tài khoản.');
    } else {
      setFullName('');
      setEmail('');
      setPassword('');
      loadTeachers();
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
        <h1 className="mb-1 text-xl font-bold text-slate-900">Cấp tài khoản cho đồng nghiệp</h1>
        <p className="mb-4 text-xs text-slate-500">
          Đăng ký tự do đã đóng. Chỉ Quản trị viên mới có quyền tạo thêm tài khoản giáo viên.
        </p>

        {error && <p className="mb-3 text-xs text-red-600">{error}</p>}

        <form onSubmit={handleCreate} className="grid gap-3 sm:grid-cols-4">
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Họ tên giáo viên"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email đăng nhập"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mật khẩu (tối thiểu 6 ký tự)"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700"
          >
            <UserPlus className="h-4 w-4" />
            <span>Tạo tài khoản</span>
          </button>
        </form>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
            <tr>
              <th className="px-3 py-2">Họ và tên</th>
              <th className="px-3 py-2">Email</th>
              <th className="px-3 py-2">Vai trò</th>
              <th className="px-3 py-2 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {teachers.map((t) => (
              <tr key={t.id}>
                <td className="px-3 py-2.5 font-medium text-slate-900">{t.full_name}</td>
                <td className="px-3 py-2.5 text-slate-600">{t.email}</td>
                <td className="px-3 py-2.5">
                  <span
                    className={`rounded px-2 py-0.5 text-xs font-bold ${
                      t.role === 'admin'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {t.role === 'admin' ? 'Quản trị viên' : 'Giáo viên'}
                  </span>
                </td>
                <td className="px-3 py-2.5 text-right">
                  {t.role !== 'admin' && (
                    <button
                      type="button"
                      onClick={async () => {
                        if (!window.confirm(`Xóa tài khoản ${t.full_name}?`)) return;
                        await fetch(`/api/teachers?id=${t.id}`, { method: 'DELETE' });
                        loadTeachers();
                      }}
                      className="text-rose-500 hover:text-rose-700"
                    >
                      <Trash2 className="h-4 w-4 inline" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
