'use client';

import React, { useEffect, useState } from 'react';
import { Send, BarChart3, Trash2 } from 'lucide-react';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyItem = any;

export default function AssignExamPage() {
  const [exams, setExams] = useState<AnyItem[]>([]);
  const [classes, setClasses] = useState<AnyItem[]>([]);
  const [assignments, setAssignments] = useState<AnyItem[]>([]);

  const [examId, setExamId] = useState('');
  const [classId, setClassId] = useState('');
  const [title, setTitle] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(90);
  const [openAt, setOpenAt] = useState('');
  const [closeAt, setCloseAt] = useState('');
  const [maxAttempts, setMaxAttempts] = useState(1);

  const [viewingResultsId, setViewingResultsId] = useState<string | null>(null);
  const [results, setResults] = useState<AnyItem[]>([]);

  const loadAll = async () => {
    const [exRes, clRes, asRes] = await Promise.all([
      fetch('/api/exams'),
      fetch('/api/classes'),
      fetch('/api/assignments'),
    ]);
    const [exData, clData, asData] = await Promise.all([exRes.json(), clRes.json(), asRes.json()]);
    setExams(exData.exams || []);
    setClasses(clData.classes || []);
    setAssignments(asData.assignments || []);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/assignments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        examId,
        classId,
        title,
        durationMinutes,
        openAt: openAt || null,
        closeAt: closeAt || null,
        maxAttempts,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || 'Lỗi giao đề.');
    } else {
      setTitle('');
      loadAll();
    }
  };

  const handleViewResults = async (assignId: string) => {
    setViewingResultsId(assignId);
    const res = await fetch(`/api/assignments/${assignId}/results`);
    const data = await res.json();
    setResults(data.results || []);
  };

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
        <h1 className="mb-4 text-xl font-bold text-slate-900">Giao đề & Mở phòng thi cho lớp</h1>

        <form onSubmit={handleAssign} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Chọn đề thi *</label>
            <select
              required
              value={examId}
              onChange={(e) => {
                setExamId(e.target.value);
                const found = exams.find((x) => x.id === e.target.value);
                if (found && !title) setTitle(found.title);
                if (found) setDurationMinutes(found.duration_minutes);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">-- Chọn đề trong kho --</option>
              {exams.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Chọn lớp *</label>
            <select
              required
              value={classId}
              onChange={(e) => setClassId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">-- Chọn lớp --</option>
              {classes.map((cl) => (
                <option key={cl.id} value={cl.id}>
                  Lớp {cl.name} (PIN: {cl.pin_code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Tên đợt thi *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="VD: Kiểm tra 15 phút Hàm số"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Thời gian làm bài (phút)
            </label>
            <input
              type="number"
              min={5}
              max={300}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Số lần làm tối đa
            </label>
            <input
              type="number"
              min={1}
              max={20}
              value={maxAttempts}
              onChange={(e) => setMaxAttempts(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Giờ mở đề (để trống = mở ngay)
            </label>
            <input
              type="datetime-local"
              value={openAt}
              onChange={(e) => setOpenAt(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Giờ đóng đề (để trống = không giới hạn)
            </label>
            <input
              type="datetime-local"
              value={closeAt}
              onChange={(e) => setCloseAt(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex items-end sm:col-span-2">
            <button
              type="submit"
              className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
            >
              <Send className="h-4 w-4" />
              <span>Giao bài cho lớp</span>
            </button>
          </div>
        </form>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-bold text-slate-900">Danh sách phòng thi đã giao</h2>
        <div className="space-y-3">
          {assignments.map((a) => (
            <div
              key={a.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-700">
                    Lớp {a.class_name} (PIN: {a.class_pin})
                  </span>
                  <h3 className="font-bold text-slate-900">{a.title}</h3>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Thời gian: {a.duration_minutes} phút • Tối đa: {a.max_attempts} lượt • Đã nộp:{' '}
                  <strong>{a.submitted_count}</strong> bài
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleViewResults(a.id)}
                  className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <BarChart3 className="h-3.5 w-3.5" />
                  <span>Xem bảng điểm</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm('Xóa đợt giao đề này?')) return;
                    await fetch(`/api/assignments?id=${a.id}`, { method: 'DELETE' });
                    loadAll();
                  }}
                  className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {viewingResultsId && (
        <div className="rounded-2xl border border-indigo-200 bg-white p-5 sm:p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-indigo-900">Bảng điểm lớp học</h2>
            <button
              type="button"
              onClick={() => setViewingResultsId(null)}
              className="text-xs font-medium text-slate-500 hover:underline"
            >
              Đóng bảng điểm
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
                <tr>
                  <th className="px-3 py-2">STT</th>
                  <th className="px-3 py-2">Họ và tên</th>
                  <th className="px-3 py-2 text-center">Số lượt đã nộp</th>
                  <th className="px-3 py-2 text-right">Điểm cao nhất</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {results.map((r, idx) => (
                  <tr key={r.student_id}>
                    <td className="px-3 py-2 text-slate-500">{idx + 1}</td>
                    <td className="px-3 py-2 font-medium text-slate-900">{r.full_name}</td>
                    <td className="px-3 py-2 text-center text-slate-600">{r.attempts_used}</td>
                    <td className="px-3 py-2 text-right font-bold">
                      {r.highest_score !== null ? (
                        <span className="text-emerald-600">{r.highest_score}đ</span>
                      ) : (
                        <span className="text-xs font-normal text-slate-400">Chưa nộp</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
