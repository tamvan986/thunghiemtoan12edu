'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { Trophy, Play, Clock, Users, Medal } from 'lucide-react';

interface PublicExam {
  id: string;
  title: string;
  description: string;
  duration_minutes: number;
  author_name: string;
  participant_count: number;
}

interface LeaderboardRow {
  id: string;
  exam_id: string;
  guest_name: string;
  guest_school: string;
  score: number;
  duration_seconds: number;
  exam_title: string;
}

export default function PublicMockExamPage() {
  const router = useRouter();
  const [exams, setExams] = useState<PublicExam[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedExam, setSelectedExam] = useState<PublicExam | null>(null);
  const [guestName, setGuestName] = useState('');
  const [guestSchool, setGuestSchool] = useState('');
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    fetch('/api/public-exam')
      .then((res) => res.json())
      .then((data) => {
        setExams(data.exams || []);
        setLeaderboard(data.leaderboard || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleStartMock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedExam || !guestName.trim()) return;
    setStarting(true);
    try {
      const res = await fetch('/api/student/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          examId: selectedExam.id,
          guestName,
          guestSchool,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Không thể bắt đầu thi thử.');
      } else {
        sessionStorage.setItem(`exam_session_${data.attemptId}`, JSON.stringify(data));
        router.push(`/vao-thi/${data.attemptId}?mode=public`);
      }
    } finally {
      setStarting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="mx-auto max-w-6xl px-4 py-8 space-y-10">
        <section>
          <div className="mb-5">
            <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
              <Trophy className="h-6 w-6 text-amber-500" />
              <span>Phòng Thi Thử Toán 12 Công Khai</span>
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Thử sức tự do không cần mã PIN, chấm điểm ngay và ghi danh lên Bảng vàng thành tích
            </p>
          </div>

          {loading ? (
            <p className="text-sm text-slate-500">Đang tải danh sách đề thi thử...</p>
          ) : exams.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Hiện chưa có đề thi thử công khai nào được mở.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {exams.map((exam) => (
                <div
                  key={exam.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{exam.title}</h3>
                    <p className="mt-1 text-xs text-slate-500">Giáo viên: {exam.author_name}</p>
                    <div className="mt-3 flex items-center gap-4 text-xs text-slate-600">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-indigo-600" /> {exam.duration_minutes} phút
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-emerald-600" /> {exam.participant_count} lượt thi
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedExam(exam)}
                    className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-500 py-2.5 text-sm font-bold text-white hover:bg-amber-600"
                  >
                    <Play className="h-4 w-4" />
                    <span>Vào thi thử ngay</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-900">
            <Medal className="h-5 w-5 text-amber-500" />
            <span>Bảng xếp hạng Thi thử (Top 50)</span>
          </h2>

          {leaderboard.length === 0 ? (
            <p className="text-sm text-slate-500">Chưa có thí sinh nào hoàn thành bài thi thử.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
                  <tr>
                    <th className="px-3 py-2.5">Hạng</th>
                    <th className="px-3 py-2.5">Họ và tên</th>
                    <th className="px-3 py-2.5">Trường / Lớp</th>
                    <th className="px-3 py-2.5">Đề thi</th>
                    <th className="px-3 py-2.5 text-right">Điểm</th>
                    <th className="px-3 py-2.5 text-right">Thời gian</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {leaderboard.map((row, idx) => (
                    <tr key={row.id} className="hover:bg-slate-50">
                      <td className="px-3 py-2.5 font-bold text-indigo-700">#{idx + 1}</td>
                      <td className="px-3 py-2.5 font-semibold text-slate-900">{row.guest_name}</td>
                      <td className="px-3 py-2.5 text-slate-600">{row.guest_school || '—'}</td>
                      <td className="px-3 py-2.5 text-slate-600 max-w-[200px] truncate">{row.exam_title}</td>
                      <td className="px-3 py-2.5 text-right font-extrabold text-emerald-600">
                        {row.score}đ
                      </td>
                      <td className="px-3 py-2.5 text-right text-xs text-slate-500">
                        {Math.floor(row.duration_seconds / 60)}p {row.duration_seconds % 60}s
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {selectedExam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">Thông tin thí sinh thi thử</h3>
            <p className="mt-1 text-xs text-slate-500">Đề: {selectedExam.title}</p>

            <form onSubmit={handleStartMock} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Họ và tên *</label>
                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Nhập họ tên để hiển thị trên BXH"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Trường / Lớp (không bắt buộc)
                </label>
                <input
                  type="text"
                  value={guestSchool}
                  onChange={(e) => setGuestSchool(e.target.value)}
                  placeholder="VD: 12A3 - THPT Ba Tri"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedExam(null)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={starting}
                  className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-700"
                >
                  {starting ? 'Đang vào thi...' : 'Bắt đầu làm bài'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
