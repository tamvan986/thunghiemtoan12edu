'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { KeyRound, UserCheck, Play, Clock, AlertCircle, CheckCircle } from 'lucide-react';

interface StudentOption {
  id: string;
  student_code: string;
  full_name: string;
}

interface AssignmentOption {
  id: string;
  title: string;
  duration_minutes: number;
  open_at: string | null;
  close_at: string | null;
  max_attempts: number;
}

export default function StudentJoinPage() {
  const router = useRouter();
  const [pinCode, setPinCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [classInfo, setClassInfo] = useState<{ id: string; name: string; pin_code: string } | null>(null);
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [assignments, setAssignments] = useState<AssignmentOption[]>([]);

  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [selectedAssignmentId, setSelectedAssignmentId] = useState('');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [pastAttempts, setPastAttempts] = useState<any[]>([]);
  const [checkingAttempts, setCheckingAttempts] = useState(false);
  const [starting, setStarting] = useState(false);

  const handleJoinPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/student/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pinCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Mã PIN không chính xác.');
      } else {
        setClassInfo(data.classInfo);
        setStudents(data.students);
        setAssignments(data.assignments);
        if (data.assignments.length > 0) {
          setSelectedAssignmentId(data.assignments[0].id);
        }
      }
    } catch {
      setError('Lỗi kết nối máy chủ.');
    } finally {
      setLoading(false);
    }
  };

  const checkHistory = async (assignId: string, studId: string) => {
    if (!assignId || !studId) {
      setPastAttempts([]);
      return;
    }
    setCheckingAttempts(true);
    try {
      const res = await fetch(
        `/api/student/start?assignmentId=${assignId}&studentId=${studId}`
      );
      const data = await res.json();
      if (res.ok) {
        setPastAttempts(data.attempts || []);
      }
    } finally {
      setCheckingAttempts(false);
    }
  };

  const handleStartExam = async () => {
    if (!selectedStudentId || !selectedAssignmentId) {
      setError('Vui lòng chọn tên của bạn và bài kiểm tra.');
      return;
    }
    setError('');
    setStarting(true);
    try {
      const res = await fetch('/api/student/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assignmentId: selectedAssignmentId,
          studentId: selectedStudentId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Không thể bắt đầu làm bài.');
      } else {
        sessionStorage.setItem(`exam_session_${data.attemptId}`, JSON.stringify(data));
        router.push(`/vao-thi/${data.attemptId}`);
      }
    } catch {
      setError('Lỗi kết nối khi vào phòng thi.');
    } finally {
      setStarting(false);
    }
  };

  const currentAssign = assignments.find((a) => a.id === selectedAssignmentId);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="mx-auto max-w-xl px-4 py-10">
        {!classInfo ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
              <KeyRound className="h-7 w-7" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Vào lớp làm bài thi</h1>
            <p className="mt-1 text-sm text-slate-500">
              Nhập mã PIN lớp học (4–6 chữ số) do giáo viên cung cấp
            </p>

            {error && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleJoinPin} className="mt-6 space-y-4">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                placeholder="Nhập mã PIN..."
                className="w-full rounded-xl border-2 border-slate-300 py-3.5 text-center font-mono text-2xl font-bold tracking-[0.4em] focus:border-emerald-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-emerald-600 py-3.5 text-base font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {loading ? 'Đang tìm lớp...' : 'Tiếp tục'}
              </button>
            </form>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-semibold uppercase text-emerald-600">
                  Mã PIN: {classInfo.pin_code}
                </span>
                <h1 className="text-2xl font-bold text-slate-900">Lớp {classInfo.name}</h1>
              </div>
              <button
                type="button"
                onClick={() => {
                  setClassInfo(null);
                  setSelectedStudentId('');
                  setPastAttempts([]);
                  setError('');
                }}
                className="text-xs font-medium text-slate-500 hover:text-indigo-600"
              >
                Đổi mã PIN
              </button>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-slate-800">
                <UserCheck className="h-4 w-4 text-indigo-600" />
                <span>1. Chọn họ tên của bạn trong danh sách lớp *</span>
              </label>
              <select
                value={selectedStudentId}
                onChange={(e) => {
                  setSelectedStudentId(e.target.value);
                  checkHistory(selectedAssignmentId, e.target.value);
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm font-medium"
              >
                <option value="">-- Nhấn để chọn tên của bạn --</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.full_name} {s.student_code ? `(${s.student_code})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-bold text-slate-800">
                2. Chọn bài kiểm tra / đề ôn tập *
              </label>
              {assignments.length === 0 ? (
                <p className="rounded-xl bg-slate-100 p-4 text-sm text-slate-600">
                  Hiện tại lớp chưa có bài kiểm tra nào được giao.
                </p>
              ) : (
                <select
                  value={selectedAssignmentId}
                  onChange={(e) => {
                    setSelectedAssignmentId(e.target.value);
                    checkHistory(e.target.value, selectedStudentId);
                  }}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm font-medium"
                >
                  {assignments.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.title} ({a.duration_minutes} phút)
                    </option>
                  ))}
                </select>
              )}
            </div>

            {currentAssign && selectedStudentId && (
              <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 p-4 space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-indigo-600" /> Thời gian làm bài:
                  </span>
                  <strong className="text-slate-900">{currentAssign.duration_minutes} phút</strong>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Số lượt làm bài:</span>
                  <strong className="text-indigo-700">
                    {checkingAttempts
                      ? 'Đang kiểm tra...'
                      : `Đã làm ${pastAttempts.length} / ${currentAssign.max_attempts} lượt`}
                  </strong>
                </div>

                {currentAssign.open_at && (
                  <div className="text-xs text-slate-500">
                    Mở đề: {new Date(currentAssign.open_at).toLocaleString('vi-VN')}
                  </div>
                )}
                {currentAssign.close_at && (
                  <div className="text-xs text-slate-500">
                    Hạn chót: {new Date(currentAssign.close_at).toLocaleString('vi-VN')}
                  </div>
                )}

                {pastAttempts.length > 0 && (
                  <div className="mt-2 border-t border-indigo-200/70 pt-2 space-y-1">
                    <p className="text-xs font-semibold text-slate-700">Lịch sử các lượt trước:</p>
                    {pastAttempts.map((att, i) => (
                      <div key={att.id} className="flex items-center justify-between text-xs">
                        <span>Lần {pastAttempts.length - i}:</span>
                        {att.submitted_at ? (
                          <span className="flex items-center gap-1 font-bold text-emerald-700">
                            <CheckCircle className="h-3.5 w-3.5" /> {att.score} điểm
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 font-medium text-amber-700">
                            <AlertCircle className="h-3.5 w-3.5" /> Đang làm dở
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {currentAssign && (
              <button
                type="button"
                disabled={starting || !selectedStudentId}
                onClick={handleStartExam}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3.5 text-base font-bold text-white shadow-md hover:bg-emerald-700 disabled:opacity-50"
              >
                <Play className="h-5 w-5" />
                <span>{starting ? 'Đang chuẩn bị đề thi...' : 'Bắt đầu làm bài'}</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
