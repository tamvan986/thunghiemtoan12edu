'use client';

import React, { useEffect, useState } from 'react';
import ExamEditor, { ExamFormData } from '@/components/ExamEditor';
import { Plus, Edit, Trash2, Copy, Download, Share2, Globe } from 'lucide-react';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ExamRecord = any;

export default function TeacherExamsPage() {
  const [exams, setExams] = useState<ExamRecord[]>([]);
  const [currentUserId, setCurrentUserId] = useState('');
  const [loading, setLoading] = useState(true);
  const [editingExam, setEditingExam] = useState<ExamFormData | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const loadExams = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/exams');
      const data = await res.json();
      setExams(data.exams || []);
      setCurrentUserId(data.currentUserId || '');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExams();
  }, []);

  const handleSaveExam = async (formData: ExamFormData) => {
    const isEdit = Boolean(formData.id);
    const url = isEdit ? `/api/exams/${formData.id}` : '/api/exams';
    const method = isEdit ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Lỗi lưu đề thi.');

    setIsCreating(false);
    setEditingExam(null);
    await loadExams();
  };

  const handleCloneExam = async (exam: ExamRecord) => {
    const res = await fetch('/api/exams', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: `${exam.title} (Bản sao)`,
        description: exam.description,
        duration_minutes: exam.duration_minutes,
        is_shared: false,
        is_public_mock: false,
        questions: exam.questions,
      }),
    });
    if (res.ok) {
      alert('Đã sao chép đề thi về kho cá nhân của bạn!');
      loadExams();
    }
  };

  const handleDeleteExam = async (id: string) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa đề thi này?')) return;
    const res = await fetch(`/api/exams/${id}`, { method: 'DELETE' });
    if (res.ok) loadExams();
  };

  const handleDownloadJson = (exam: ExamRecord) => {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            title: exam.title,
            duration_minutes: exam.duration_minutes,
            questions: exam.questions,
          },
          null,
          2
        ),
      ],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${exam.title.replace(/\s+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (isCreating || editingExam) {
    return (
      <ExamEditor
        initialData={editingExam || undefined}
        onSave={handleSaveExam}
        onCancel={() => {
          setIsCreating(false);
          setEditingExam(null);
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Kho đề thi Toán 12</h1>
          <p className="text-sm text-slate-500">
            Quản lý đề cá nhân và tham khảo, sao chép đề dùng chung từ đồng nghiệp
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreating(true)}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          <span>Tạo đề thi mới</span>
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Đang tải danh sách đề thi...</p>
      ) : exams.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Chưa có đề thi nào. Hãy bấm &ldquo;Tạo đề thi mới&rdquo; hoặc nhập từ file JSON / Word / PDF.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {exams.map((exam) => {
            const isOwner = exam.teacher_id === currentUserId;
            const p1 = exam.questions?.part1?.length || 0;
            const p2 = exam.questions?.part2?.length || 0;
            const p3 = exam.questions?.part3?.length || 0;

            return (
              <div
                key={exam.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {isOwner ? (
                      <span className="rounded bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-700">
                        Đề của tôi
                      </span>
                    ) : (
                      <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                        GV: {exam.author_name}
                      </span>
                    )}
                    {exam.is_shared && (
                      <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700">
                        <Share2 className="h-3 w-3" /> Dùng chung
                      </span>
                    )}
                    {exam.is_public_mock && (
                      <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 font-medium text-amber-700">
                        <Globe className="h-3 w-3" /> Thi thử mở
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 text-base font-bold text-slate-900">{exam.title}</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Thời gian: {exam.duration_minutes} phút • Cấu trúc: {p1} TN, {p2} Đ/S, {p3} TLN
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 text-xs font-medium">
                  {isOwner && (
                    <>
                      <button
                        type="button"
                        onClick={() => setEditingExam(exam)}
                        className="flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50"
                      >
                        <Edit className="h-3.5 w-3.5" /> Sửa
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteExam(exam.id)}
                        className="flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Xóa
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => handleCloneExam(exam)}
                    className="flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-indigo-700 hover:bg-indigo-100"
                  >
                    <Copy className="h-3.5 w-3.5" /> Sao chép
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownloadJson(exam)}
                    className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-slate-600 hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5" /> JSON
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
