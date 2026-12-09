'use client';

import React, { useEffect, useState } from 'react';
import * as XLSX from 'xlsx';
import { Plus, Users, Upload, Trash2, UserPlus } from 'lucide-react';

interface ClassItem {
  id: string;
  name: string;
  pin_code: string;
  student_count: number;
}

interface StudentItem {
  id: string;
  student_code: string;
  full_name: string;
}

export default function TeacherClassesPage() {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [selectedClass, setSelectedClass] = useState<ClassItem | null>(null);
  const [students, setStudents] = useState<StudentItem[]>([]);

  const [newClassName, setNewClassName] = useState('');
  const [newPinCode, setNewPinCode] = useState('');
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentCode, setNewStudentCode] = useState('');
  const [error, setError] = useState('');

  const loadClasses = async () => {
    const res = await fetch('/api/classes');
    const data = await res.json();
    setClasses(data.classes || []);
  };

  const loadStudents = async (classId: string) => {
    const res = await fetch(`/api/classes/${classId}/students`);
    const data = await res.json();
    setStudents(data.students || []);
  };

  useEffect(() => {
    loadClasses();
  }, []);

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/classes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newClassName, pinCode: newPinCode }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Lỗi tạo lớp.');
    } else {
      setNewClassName('');
      setNewPinCode('');
      loadClasses();
    }
  };

  const handleAddSingleStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClass || !newStudentName.trim()) return;
    const res = await fetch(`/api/classes/${selectedClass.id}/students`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName: newStudentName, studentCode: newStudentCode }),
    });
    if (res.ok) {
      setNewStudentName('');
      setNewStudentCode('');
      loadStudents(selectedClass.id);
      loadClasses();
    }
  };

  const handleImportExcel = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedClass) return;

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer);
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const rows = XLSX.utils.sheet_to_json<any>(sheet);

      const parsedStudents = rows
        .map((row) => {
          const name =
            row['Họ và tên'] ||
            row['Họ tên'] ||
            row['Ho ten'] ||
            row['full_name'] ||
            row['Name'] ||
            Object.values(row)[0];
          const code = row['Mã HS'] || row['SBD'] || row['student_code'] || '';
          return {
            fullName: String(name || '').trim(),
            studentCode: String(code || '').trim(),
          };
        })
        .filter((s) => s.fullName && s.fullName !== 'Họ và tên' && s.fullName !== 'Họ tên');

      if (parsedStudents.length === 0) {
        alert('Không tìm thấy dữ liệu học sinh hợp lệ trong file Excel/CSV.');
        return;
      }

      const res = await fetch(`/api/classes/${selectedClass.id}/students`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ students: parsedStudents }),
      });
      const data = await res.json();
      if (res.ok) {
        alert(`Đã nhập thành công ${data.addedCount} học sinh!`);
        loadStudents(selectedClass.id);
        loadClasses();
      }
    } catch {
      alert('Lỗi đọc file Excel/CSV.');
    } finally {
      e.target.value = '';
    }
  };

  const handleDeleteStudent = async (studentId: string) => {
    if (!selectedClass) return;
    await fetch(`/api/classes/${selectedClass.id}/students?studentId=${studentId}`, {
      method: 'DELETE',
    });
    loadStudents(selectedClass.id);
    loadClasses();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-base font-bold text-slate-900">Tạo lớp học mới</h2>
          {error && <p className="mb-2 text-xs text-red-600">{error}</p>}
          <form onSubmit={handleCreateClass} className="space-y-3">
            <input
              type="text"
              required
              value={newClassName}
              onChange={(e) => setNewClassName(e.target.value)}
              placeholder="Tên lớp (VD: 12A3)"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              required
              value={newPinCode}
              onChange={(e) => setNewPinCode(e.target.value.replace(/\D/g, ''))}
              placeholder="Mã PIN vào lớp (4-6 số)"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm"
            />
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              <span>Tạo lớp</span>
            </button>
          </form>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-2">
          <h2 className="mb-2 text-base font-bold text-slate-900">Danh sách lớp ({classes.length})</h2>
          {classes.map((cls) => (
            <div
              key={cls.id}
              onClick={() => {
                setSelectedClass(cls);
                loadStudents(cls.id);
              }}
              className={`cursor-pointer rounded-xl border p-3.5 transition ${
                selectedClass?.id === cls.id
                  ? 'border-indigo-600 bg-indigo-50'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">Lớp {cls.name}</span>
                <span className="rounded bg-emerald-100 px-2 py-0.5 font-mono text-xs font-bold text-emerald-800">
                  PIN: {cls.pin_code}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                <span>{cls.student_count} học sinh</span>
                <button
                  type="button"
                  onClick={async (e) => {
                    e.stopPropagation();
                    if (!window.confirm(`Xóa lớp ${cls.name}?`)) return;
                    await fetch(`/api/classes?id=${cls.id}`, { method: 'DELETE' });
                    if (selectedClass?.id === cls.id) setSelectedClass(null);
                    loadClasses();
                  }}
                  className="text-rose-500 hover:underline"
                >
                  Xóa lớp
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-2">
        {!selectedClass ? (
          <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
            <Users className="mb-2 h-8 w-8 text-slate-400" />
            <p>Chọn một lớp ở cột bên trái để xem và nhập danh sách học sinh</p>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Danh sách học sinh — Lớp {selectedClass.name}
                </h2>
                <p className="text-xs text-slate-500">
                  Mã PIN vào phòng thi: <strong className="font-mono text-emerald-700">{selectedClass.pin_code}</strong>
                </p>
              </div>

              <label className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700">
                <Upload className="h-4 w-4" />
                <span>Nhập Excel / CSV</span>
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleImportExcel}
                  className="hidden"
                />
              </label>
            </div>

            <form onSubmit={handleAddSingleStudent} className="flex flex-wrap gap-2">
              <input
                type="text"
                value={newStudentCode}
                onChange={(e) => setNewStudentCode(e.target.value)}
                placeholder="Mã HS / SBD (tùy chọn)"
                className="w-36 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                value={newStudentName}
                onChange={(e) => setNewStudentName(e.target.value)}
                placeholder="Họ và tên học sinh..."
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="flex items-center gap-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <UserPlus className="h-4 w-4" />
                <span>Thêm</span>
              </button>
            </form>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
                  <tr>
                    <th className="px-3 py-2">STT</th>
                    <th className="px-3 py-2">Mã HS</th>
                    <th className="px-3 py-2">Họ và tên</th>
                    <th className="px-3 py-2 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {students.map((st, idx) => (
                    <tr key={st.id}>
                      <td className="px-3 py-2 text-slate-500">{idx + 1}</td>
                      <td className="px-3 py-2 font-mono text-xs">{st.student_code || '—'}</td>
                      <td className="px-3 py-2 font-medium text-slate-900">{st.full_name}</td>
                      <td className="px-3 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteStudent(st.id)}
                          className="text-rose-500 hover:text-rose-700"
                        >
                          <Trash2 className="h-4 w-4 inline" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {students.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-6 text-center text-xs text-slate-500">
                        Lớp chưa có học sinh. Hãy nhập từ file Excel/CSV (cột &ldquo;Họ và tên&rdquo;).
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
