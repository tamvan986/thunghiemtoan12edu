'use client';

import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Upload,
  Sparkles,
  FileText,
  Save,
  X,
  Loader2,
  Eye,
} from 'lucide-react';
import MathText from './MathText';
import {
  ExamQuestions,
  Part1Question,
  Part2Question,
  Part3Question,
} from '@/lib/grading';

export interface ExamFormData {
  id?: string;
  title: string;
  description: string;
  duration_minutes: number;
  is_shared: boolean;
  is_public_mock: boolean;
  questions: ExamQuestions;
}

interface ExamEditorProps {
  initialData?: ExamFormData;
  onSave: (data: ExamFormData) => Promise<void>;
  onCancel: () => void;
}

export default function ExamEditor({ initialData, onSave, onCancel }: ExamEditorProps) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [duration, setDuration] = useState(initialData?.duration_minutes || 90);
  const [isShared, setIsShared] = useState(initialData?.is_shared || false);
  const [isPublicMock, setIsPublicMock] = useState(initialData?.is_public_mock || false);

  const [questions, setQuestions] = useState<ExamQuestions>(
    initialData?.questions || { part1: [], part2: [], part3: [] }
  );

  const [activeTab, setActiveTab] = useState<'part1' | 'part2' | 'part3'>('part1');
  const [previewMode, setPreviewMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiTopic, setAiTopic] = useState('');
  const [showAiPanel, setShowAiPanel] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const addPart1 = () => {
    const nextItem: Part1Question = {
      id: `p1_${Date.now()}`,
      question: '',
      options: ['', '', '', ''],
      answer: 'A',
      explanation: '',
    };
    setQuestions((prev) => ({ ...prev, part1: [...prev.part1, nextItem] }));
  };

  const addPart2 = () => {
    const nextItem: Part2Question = {
      id: `p2_${Date.now()}`,
      question: '',
      statements: ['', '', '', ''],
      answers: [true, true, false, false],
      explanation: '',
    };
    setQuestions((prev) => ({ ...prev, part2: [...prev.part2, nextItem] }));
  };

  const addPart3 = () => {
    const nextItem: Part3Question = {
      id: `p3_${Date.now()}`,
      question: '',
      answer: '',
      explanation: '',
    };
    setQuestions((prev) => ({ ...prev, part3: [...prev.part3, nextItem] }));
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const qData: ExamQuestions = parsed.questions ? parsed.questions : parsed;
      if (!Array.isArray(qData.part1) && !Array.isArray(qData.part2) && !Array.isArray(qData.part3)) {
        throw new Error('Cấu trúc JSON không hợp lệ (cần có part1, part2 hoặc part3).');
      }
      if (parsed.title && !title) setTitle(parsed.title);
      if (parsed.description && !description) setDescription(parsed.description);
      if (parsed.duration_minutes) setDuration(Number(parsed.duration_minutes));

      setQuestions({
        part1: qData.part1 || [],
        part2: qData.part2 || [],
        part3: qData.part3 || [],
      });
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Tệp JSON không đúng định dạng.');
    } finally {
      e.target.value = '';
    }
  };

  const handleAiUploadDoc = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setAiLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/exams/ai', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Lỗi AI bóc tách file.');

      setQuestions({
        part1: data.questions.part1 || [],
        part2: data.questions.part2 || [],
        part3: data.questions.part3 || [],
      });
      if (!title) {
        setTitle(file.name.replace(/\.(docx|pdf)$/i, ''));
      }
      setShowAiPanel(false);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Lỗi xử lý tệp bằng AI.');
    } finally {
      setAiLoading(false);
      e.target.value = '';
    }
  };

  const handleAiGenerate = async (mode: 'topic' | 'similar') => {
    setErrorMsg('');
    setAiLoading(true);
    try {
      const res = await fetch('/api/exams/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          topicPrompt: aiTopic,
          sourceQuestions: mode === 'similar' ? questions : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Lỗi AI sinh đề.');

      setQuestions({
        part1: data.questions.part1 || [],
        part2: data.questions.part2 || [],
        part3: data.questions.part3 || [],
      });
      if (mode === 'similar' && title) {
        setTitle(`${title} (Đề tương tự AI)`);
      }
      setShowAiPanel(false);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể sinh đề bằng AI.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!title.trim()) {
      setErrorMsg('Vui lòng nhập tên đề thi.');
      return;
    }
    setSaving(true);
    try {
      await onSave({
        id: initialData?.id,
        title: title.trim(),
        description,
        duration_minutes: duration,
        is_shared: isShared,
        is_public_mock: isPublicMock,
        questions,
      });
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Lỗi khi lưu đề thi.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <h2 className="text-xl font-bold text-slate-900">
          {initialData?.id ? 'Chỉnh sửa đề thi' : 'Tạo đề thi Toán 12 mới'}
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
            <Upload className="h-4 w-4 text-indigo-600" />
            <span>Nhập JSON</span>
            <input type="file" accept=".json" onChange={handleImportJson} className="hidden" />
          </label>

          <button
            type="button"
            onClick={() => setShowAiPanel(!showAiPanel)}
            className="flex items-center gap-1.5 rounded-lg bg-purple-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-purple-700"
          >
            <Sparkles className="h-4 w-4" />
            <span>Trợ lý AI Gemini</span>
          </button>

          <button
            type="button"
            onClick={() => setPreviewMode(!previewMode)}
            className="flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-700 hover:bg-indigo-100"
          >
            <Eye className="h-4 w-4" />
            <span>{previewMode ? 'Chế độ sửa' : 'Xem trước LaTeX'}</span>
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      {showAiPanel && (
        <div className="mb-6 rounded-xl border border-purple-200 bg-purple-50/60 p-4">
          <h3 className="mb-3 flex items-center gap-2 font-semibold text-purple-900">
            <Sparkles className="h-4 w-4 text-purple-600" />
            Công cụ AI biên soạn & bóc tách đề (Model: gemini-3.8-flash)
          </h3>

          {aiLoading ? (
            <div className="flex items-center gap-2 py-4 text-sm font-medium text-purple-700">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>AI đang phân tích và biên soạn câu hỏi LaTeX, vui lòng chờ giây lát...</span>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-purple-200 bg-white p-3">
                <p className="mb-2 text-sm font-semibold text-slate-800">
                  1. Bóc tách đề từ file Word (.docx) hoặc PDF
                </p>
                <p className="mb-3 text-xs text-slate-500">
                  AI tự nhận diện Phần I, II, III và chuyển công thức sang LaTeX.
                </p>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-purple-600 px-3 py-2 text-xs font-medium text-white hover:bg-purple-700">
                  <FileText className="h-4 w-4" />
                  <span>Chọn file .docx hoặc .pdf</span>
                  <input
                    type="file"
                    accept=".docx,.pdf"
                    onChange={handleAiUploadDoc}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="rounded-lg border border-purple-200 bg-white p-3">
                <p className="mb-2 text-sm font-semibold text-slate-800">
                  2. Sinh đề tự động hoặc tạo đề tương tự
                </p>
                <input
                  type="text"
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value)}
                  placeholder="VD: Khảo sát hàm số và ứng dụng đạo hàm (5 câu TN, 2 Đ/S, 2 TLN)"
                  className="mb-2 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleAiGenerate('topic')}
                    className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
                  >
                    Sinh đề theo yêu cầu
                  </button>
                  {(questions.part1.length > 0 || questions.part2.length > 0) && (
                    <button
                      type="button"
                      onClick={() => handleAiGenerate('similar')}
                      className="rounded-lg border border-purple-300 bg-purple-50 px-3 py-1.5 text-xs font-medium text-purple-700 hover:bg-purple-100"
                    >
                      Sinh đề tương tự đề hiện tại
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium text-slate-700">Tên đề thi *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="VD: Đề kiểm tra giữa kỳ 1 - Toán 12"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Thời gian mặc định (phút)
            </label>
            <input
              type="number"
              min={5}
              max={300}
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 rounded-lg bg-slate-50 p-3 text-sm">
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={isShared}
              onChange={(e) => setIsShared(e.target.checked)}
              className="h-4 w-4 rounded text-indigo-600"
            />
            <span>Chia sẻ cho giáo viên khác (xem/sao chép)</span>
          </label>

          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={isPublicMock}
              onChange={(e) => setIsPublicMock(e.target.checked)}
              className="h-4 w-4 rounded text-indigo-600"
            />
            <span>Mở làm đề Thi thử công khai (có BXH)</span>
          </label>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
          <button
            type="button"
            onClick={() => setActiveTab('part1')}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              activeTab === 'part1'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Phần I: Trắc nghiệm ({questions.part1.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('part2')}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              activeTab === 'part2'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Phần II: Đúng/Sai ({questions.part2.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('part3')}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              activeTab === 'part3'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Phần III: Trả lời ngắn ({questions.part3.length})
          </button>
        </div>

        {activeTab === 'part1' && (
          <div className="space-y-4">
            {questions.part1.map((q, idx) => (
              <div key={q.id} className="rounded-xl border border-slate-200 p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-semibold text-indigo-700">Câu {idx + 1} (0,25 điểm)</span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuestions((prev) => ({
                        ...prev,
                        part1: prev.part1.filter((_, i) => i !== idx),
                      }))
                    }
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {previewMode ? (
                  <div className="space-y-2 text-sm">
                    <div className="font-medium">
                      <MathText text={q.question} />
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {(['A', 'B', 'C', 'D'] as const).map((opt, oIdx) => (
                        <div
                          key={opt}
                          className={`rounded border p-2 ${
                            q.answer === opt
                              ? 'border-emerald-500 bg-emerald-50 font-medium'
                              : 'border-slate-200'
                          }`}
                        >
                          <span className="mr-1.5 font-bold">{opt}.</span>
                          <MathText text={q.options[oIdx]} />
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <textarea
                      rows={2}
                      value={q.question}
                      onChange={(e) => {
                        const updated = [...questions.part1];
                        updated[idx] = { ...q, question: e.target.value };
                        setQuestions({ ...questions, part1: updated });
                      }}
                      placeholder="Nhập nội dung câu hỏi (dùng $...$ cho công thức LaTeX)..."
                      className="w-full rounded-lg border border-slate-300 p-2 text-sm"
                    />
                    <div className="grid gap-2 sm:grid-cols-2">
                      {(['A', 'B', 'C', 'D'] as const).map((opt, oIdx) => (
                        <div key={opt} className="flex items-center gap-2">
                          <input
                            type="radio"
                            name={`ans_${q.id}`}
                            checked={q.answer === opt}
                            onChange={() => {
                              const updated = [...questions.part1];
                              updated[idx] = { ...q, answer: opt };
                              setQuestions({ ...questions, part1: updated });
                            }}
                          />
                          <span className="font-bold text-sm">{opt}.</span>
                          <input
                            type="text"
                            value={q.options[oIdx]}
                            onChange={(e) => {
                              const newOpts = [...q.options] as [string, string, string, string];
                              newOpts[oIdx] = e.target.value;
                              const updated = [...questions.part1];
                              updated[idx] = { ...q, options: newOpts };
                              setQuestions({ ...questions, part1: updated });
                            }}
                            placeholder={`Phương án ${opt}`}
                            className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm"
                          />
                        </div>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={q.explanation || ''}
                      onChange={(e) => {
                        const updated = [...questions.part1];
                        updated[idx] = { ...q, explanation: e.target.value };
                        setQuestions({ ...questions, part1: updated });
                      }}
                      placeholder="Lời giải chi tiết (hiển thị sau khi học sinh nộp bài)..."
                      className="w-full rounded border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs"
                    />
                  </div>
                )}
              </div>
            ))}

            <button
              type="button"
              onClick={addPart1}
              className="flex items-center gap-1.5 rounded-lg border border-dashed border-indigo-400 px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-50"
            >
              <Plus className="h-4 w-4" />
              <span>Thêm câu trắc nghiệm (Phần I)</span>
            </button>
          </div>
        )}

        {activeTab === 'part2' && (
          <div className="space-y-4">
            <p className="rounded-lg bg-amber-50 p-2.5 text-xs text-amber-800">
              Thang điểm Bộ GD&ĐT: Đúng 1 ý được 0,1đ | Đúng 2 ý được 0,25đ | Đúng 3 ý được 0,5đ | Đúng cả 4 ý được 1,0đ.
            </p>
            {questions.part2.map((q, idx) => (
              <div key={q.id} className="rounded-xl border border-slate-200 p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-semibold text-indigo-700">Câu {idx + 1} Đúng/Sai (Tối đa 1,0 điểm)</span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuestions((prev) => ({
                        ...prev,
                        part2: prev.part2.filter((_, i) => i !== idx),
                      }))
                    }
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {previewMode ? (
                  <div className="space-y-2 text-sm">
                    <div className="font-medium">
                      <MathText text={q.question} />
                    </div>
                    <div className="space-y-1.5">
                      {(['a', 'b', 'c', 'd'] as const).map((lbl, sIdx) => (
                        <div key={lbl} className="flex items-center justify-between rounded border p-2">
                          <div>
                            <span className="mr-1.5 font-bold">{lbl})</span>
                            <MathText text={q.statements[sIdx]} />
                          </div>
                          <span
                            className={`rounded px-2 py-0.5 text-xs font-bold ${
                              q.answers[sIdx]
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {q.answers[sIdx] ? 'ĐÚNG' : 'SAI'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <textarea
                      rows={2}
                      value={q.question}
                      onChange={(e) => {
                        const updated = [...questions.part2];
                        updated[idx] = { ...q, question: e.target.value };
                        setQuestions({ ...questions, part2: updated });
                      }}
                      placeholder="Nhập nội dung dẫn chung cho 4 mệnh đề..."
                      className="w-full rounded-lg border border-slate-300 p-2 text-sm"
                    />
                    <div className="space-y-2">
                      {(['a', 'b', 'c', 'd'] as const).map((lbl, sIdx) => (
                        <div key={lbl} className="flex flex-wrap items-center gap-2">
                          <span className="w-6 font-bold text-sm">{lbl})</span>
                          <input
                            type="text"
                            value={q.statements[sIdx]}
                            onChange={(e) => {
                              const newSt = [...q.statements] as [string, string, string, string];
                              newSt[sIdx] = e.target.value;
                              const updated = [...questions.part2];
                              updated[idx] = { ...q, statements: newSt };
                              setQuestions({ ...questions, part2: updated });
                            }}
                            placeholder={`Nội dung ý ${lbl}...`}
                            className="flex-1 rounded border border-slate-300 px-2.5 py-1.5 text-sm"
                          />
                          <select
                            value={q.answers[sIdx] ? 'true' : 'false'}
                            onChange={(e) => {
                              const newAns = [...q.answers] as [boolean, boolean, boolean, boolean];
                              newAns[sIdx] = e.target.value === 'true';
                              const updated = [...questions.part2];
                              updated[idx] = { ...q, answers: newAns };
                              setQuestions({ ...questions, part2: updated });
                            }}
                            className="rounded border border-slate-300 px-2.5 py-1.5 text-sm font-medium"
                          >
                            <option value="true">Đúng</option>
                            <option value="false">Sai</option>
                          </select>
                        </div>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={q.explanation || ''}
                      onChange={(e) => {
                        const updated = [...questions.part2];
                        updated[idx] = { ...q, explanation: e.target.value };
                        setQuestions({ ...questions, part2: updated });
                      }}
                      placeholder="Giải thích chi tiết..."
                      className="w-full rounded border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs"
                    />
                  </div>
                )}
              </div>
            ))}

            <button
              type="button"
              onClick={addPart2}
              className="flex items-center gap-1.5 rounded-lg border border-dashed border-indigo-400 px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-50"
            >
              <Plus className="h-4 w-4" />
              <span>Thêm câu Đúng/Sai (Phần II)</span>
            </button>
          </div>
        )}

        {activeTab === 'part3' && (
          <div className="space-y-4">
            {questions.part3.map((q, idx) => (
              <div key={q.id} className="rounded-xl border border-slate-200 p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-semibold text-indigo-700">Câu {idx + 1} Trả lời ngắn (0,5 điểm)</span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuestions((prev) => ({
                        ...prev,
                        part3: prev.part3.filter((_, i) => i !== idx),
                      }))
                    }
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {previewMode ? (
                  <div className="space-y-2 text-sm">
                    <div className="font-medium">
                      <MathText text={q.question} />
                    </div>
                    <div className="rounded bg-emerald-50 p-2 font-semibold text-emerald-800">
                      Đáp số chuẩn: {q.answer}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <textarea
                      rows={2}
                      value={q.question}
                      onChange={(e) => {
                        const updated = [...questions.part3];
                        updated[idx] = { ...q, question: e.target.value };
                        setQuestions({ ...questions, part3: updated });
                      }}
                      placeholder="Nhập đề bài câu trả lời ngắn..."
                      className="w-full rounded-lg border border-slate-300 p-2 text-sm"
                    />
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        value={q.answer}
                        onChange={(e) => {
                          const updated = [...questions.part3];
                          updated[idx] = { ...q, answer: e.target.value };
                          setQuestions({ ...questions, part3: updated });
                        }}
                        placeholder="Đáp án đúng (VD: 12.5 hoặc 12,5)"
                        className="rounded-lg border border-emerald-300 px-3 py-1.5 text-sm font-medium"
                      />
                      <input
                        type="text"
                        value={q.explanation || ''}
                        onChange={(e) => {
                          const updated = [...questions.part3];
                          updated[idx] = { ...q, explanation: e.target.value };
                          setQuestions({ ...questions, part3: updated });
                        }}
                        placeholder="Lời giải chi tiết..."
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs"
                      />
                    </div>
                  </div>
                )}
              </div>
            ))}

            <button
              type="button"
              onClick={addPart3}
              className="flex items-center gap-1.5 rounded-lg border border-dashed border-indigo-400 px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-50"
            >
              <Plus className="h-4 w-4" />
              <span>Thêm câu trả lời ngắn (Phần III)</span>
            </button>
          </div>
        )}

        <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Hủy bỏ
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'Đang lưu...' : 'Lưu đề thi'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
