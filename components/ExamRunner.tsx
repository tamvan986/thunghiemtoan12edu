'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Clock, Send, CheckCircle2, XCircle, Award, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import MathText from './MathText';
import { StudentAnswers } from '@/lib/grading';

interface StudentExamQuestions {
  part1: { id: string; question: string; options: [string, string, string, string] }[];
  part2: { id: string; question: string; statements: [string, string, string, string] }[];
  part3: { id: string; question: string }[];
}

interface ExamRunnerProps {
  attemptId: string;
  title: string;
  startedAt: string;
  durationMinutes: number;
  questions: StudentExamQuestions;
  backHref: string;
}

export default function ExamRunner({
  attemptId,
  title,
  startedAt,
  durationMinutes,
  questions,
  backHref,
}: ExamRunnerProps) {
  const [answers, setAnswers] = useState<StudentAnswers>({
    part1: {},
    part2: {},
    part3: {},
  });
  const [secondsLeft, setSecondsLeft] = useState<number>(() => {
    const endTime = new Date(startedAt).getTime() + durationMinutes * 60 * 1000;
    return Math.max(0, Math.floor((endTime - Date.now()) / 1000));
  });

  const [submitting, setSubmitting] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [result, setResult] = useState<any>(null);
  const autoSubmittedRef = useRef(false);

  const handleSubmit = useCallback(
    async (isAuto = false) => {
      if (submitting || result) return;
      if (!isAuto && !window.confirm('Bạn có chắc chắn muốn nộp bài ngay bây giờ?')) {
        return;
      }

      setSubmitting(true);
      try {
        const res = await fetch('/api/student/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ attemptId, answers }),
        });
        const data = await res.json();
        if (!res.ok) {
          alert(data.error || 'Lỗi khi nộp bài.');
        } else {
          setResult(data);
        }
      } catch {
        alert('Lỗi kết nối mạng khi nộp bài.');
      } finally {
        setSubmitting(false);
      }
    },
    [attemptId, answers, submitting, result]
  );

  useEffect(() => {
    if (result) return;
    const timer = setInterval(() => {
      const endTime = new Date(startedAt).getTime() + durationMinutes * 60 * 1000;
      const remain = Math.max(0, Math.floor((endTime - Date.now()) / 1000));
      setSecondsLeft(remain);

      if (remain <= 0 && !autoSubmittedRef.current) {
        autoSubmittedRef.current = true;
        handleSubmit(true);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [startedAt, durationMinutes, result, handleSubmit]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (result) {
    return (
      <div className="mx-auto max-w-4xl space-y-6 py-6 px-4">
        <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-6 text-center shadow-sm">
          <Award className="mx-auto mb-2 h-12 w-12 text-emerald-600" />
          <h1 className="text-2xl font-bold text-slate-900">Đã nộp bài thành công!</h1>
          <p className="mt-1 text-sm text-slate-600">{title}</p>
          <div className="mt-4 inline-block rounded-2xl bg-emerald-600 px-8 py-4 text-white shadow">
            <div className="text-xs uppercase tracking-wider opacity-90">Điểm số của bạn</div>
            <div className="text-4xl font-extrabold">{result.score} điểm</div>
          </div>
          <div className="mt-5">
            <Link
              href={backHref}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Quay lại</span>
            </Link>
          </div>
        </div>

        {result.details.part1?.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Chi tiết Phần I: Trắc nghiệm</h2>
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {result.details.part1.map((item: any, idx: number) => (
              <div
                key={item.id}
                className={`rounded-xl border p-4 ${
                  item.isCorrect ? 'border-emerald-200 bg-white' : 'border-rose-200 bg-rose-50/30'
                }`}
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-bold text-slate-800">Câu {idx + 1}</span>
                  {item.isCorrect ? (
                    <span className="flex items-center gap-1 text-xs font-bold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" /> Đúng (+0,25đ)
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-xs font-bold text-rose-700">
                      <XCircle className="h-4 w-4" /> Sai (0đ)
                    </span>
                  )}
                </div>
                <div className="mb-3 text-sm">
                  <MathText text={item.question} />
                </div>
                <div className="grid gap-2 sm:grid-cols-2 text-sm">
                  {(['A', 'B', 'C', 'D'] as const).map((opt, oIdx) => {
                    const isCorrectOpt = item.correctAnswer === opt;
                    const isUserOpt = item.userAnswer === opt;
                    let cls = 'border-slate-200 bg-white';
                    if (isCorrectOpt) cls = 'border-emerald-500 bg-emerald-50 font-semibold text-emerald-900';
                    else if (isUserOpt && !isCorrectOpt) cls = 'border-rose-500 bg-rose-100 text-rose-900';

                    return (
                      <div key={opt} className={`rounded-lg border p-2.5 ${cls}`}>
                        <span className="mr-1.5 font-bold">{opt}.</span>
                        <MathText text={item.options[oIdx]} />
                      </div>
                    );
                  })}
                </div>
                {item.explanation && (
                  <div className="mt-3 rounded-lg bg-slate-100 p-3 text-xs text-slate-700">
                    <span className="font-bold text-indigo-700">Lời giải: </span>
                    <MathText text={item.explanation} />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {result.details.part2?.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Chi tiết Phần II: Đúng / Sai</h2>
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {result.details.part2.map((item: any, idx: number) => (
              <div key={item.id} className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-bold text-slate-800">Câu {idx + 1}</span>
                  <span className="rounded-full bg-indigo-50 px-3 py-0.5 text-xs font-bold text-indigo-700">
                    Đúng {item.correctCount}/4 ý (+{item.earned}đ)
                  </span>
                </div>
                <div className="mb-3 text-sm">
                  <MathText text={item.question} />
                </div>
                <div className="space-y-2 text-sm">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {item.subResults.map((sub: any) => (
                    <div
                      key={sub.label}
                      className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border p-2.5 ${
                        sub.isCorrect ? 'border-emerald-200 bg-emerald-50/50' : 'border-rose-200 bg-rose-50/50'
                      }`}
                    >
                      <div>
                        <span className="mr-1.5 font-bold">{sub.label})</span>
                        <MathText text={sub.text} />
                      </div>
                      <div className="text-xs font-semibold">
                        Bạn chọn:{' '}
                        <span className="underline">
                          {sub.userAnswer === true ? 'Đúng' : sub.userAnswer === false ? 'Sai' : 'Bỏ trống'}
                        </span>{' '}
                        | Đáp án:{' '}
                        <span className="text-emerald-700">{sub.correctAnswer ? 'Đúng' : 'Sai'}</span>
                      </div>
                    </div>
                  ))}
                </div>
                {item.explanation && (
                  <div className="mt-3 rounded-lg bg-slate-100 p-3 text-xs text-slate-700">
                    <span className="font-bold text-indigo-700">Lời giải: </span>
                    <MathText text={item.explanation} />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {result.details.part3?.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Chi tiết Phần III: Trả lời ngắn</h2>
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {result.details.part3.map((item: any, idx: number) => (
              <div
                key={item.id}
                className={`rounded-xl border p-4 ${
                  item.isCorrect ? 'border-emerald-200 bg-white' : 'border-rose-200 bg-rose-50/30'
                }`}
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-bold text-slate-800">Câu {idx + 1}</span>
                  <span
                    className={`text-xs font-bold ${
                      item.isCorrect ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {item.isCorrect ? 'Đúng (+0,5đ)' : 'Sai (0đ)'}
                  </span>
                </div>
                <div className="mb-2 text-sm">
                  <MathText text={item.question} />
                </div>
                <div className="text-sm">
                  <span className="text-slate-600">Bài làm của bạn: </span>
                  <strong className={item.isCorrect ? 'text-emerald-700' : 'text-rose-700'}>
                    {item.userAnswer || '(Bỏ trống)'}
                  </strong>
                  <span className="mx-3 text-slate-300">|</span>
                  <span className="text-slate-600">Đáp án đúng: </span>
                  <strong className="text-emerald-700">{item.correctAnswer}</strong>
                </div>
                {item.explanation && (
                  <div className="mt-3 rounded-lg bg-slate-100 p-3 text-xs text-slate-700">
                    <span className="font-bold text-indigo-700">Lời giải: </span>
                    <MathText text={item.explanation} />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl pb-24 px-4 pt-4">
      <div className="sticky top-0 z-30 mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white/95 px-4 py-3 shadow-sm backdrop-blur">
        <div>
          <h1 className="font-bold text-slate-900 line-clamp-1">{title}</h1>
          <p className="text-xs text-slate-500">Hết giờ hệ thống sẽ tự động thu bài</p>
        </div>

        <div className="flex items-center gap-3">
          <div
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-base font-bold ${
              secondsLeft <= 300 ? 'bg-rose-100 text-rose-700 animate-pulse' : 'bg-indigo-50 text-indigo-700'
            }`}
          >
            <Clock className="h-4 w-4" />
            <span>{formatTime(secondsLeft)}</span>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={() => handleSubmit(false)}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <span>{submitting ? 'Đang nộp...' : 'Nộp bài'}</span>
          </button>
        </div>
      </div>

      <div className="space-y-8">
        {questions.part1?.length > 0 && (
          <section className="space-y-4">
            <h2 className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold uppercase tracking-wide text-white">
              Phần I. Câu trắc nghiệm nhiều phương án lựa chọn
            </h2>
            {questions.part1.map((q, idx) => (
              <div key={q.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="mb-3 text-sm sm:text-base">
                  <span className="mr-2 font-bold text-indigo-700">Câu {idx + 1}.</span>
                  <MathText text={q.question} />
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {(['A', 'B', 'C', 'D'] as const).map((opt, oIdx) => {
                    const selected = answers.part1?.[q.id] === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            part1: { ...prev.part1, [q.id]: opt },
                          }))
                        }
                        className={`flex items-start gap-2.5 rounded-xl border p-3 text-left text-sm transition ${
                          selected
                            ? 'border-indigo-600 bg-indigo-50 font-medium text-indigo-950'
                            : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            selected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {opt}
                        </span>
                        <div className="pt-0.5">
                          <MathText text={q.options[oIdx]} />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </section>
        )}

        {questions.part2?.length > 0 && (
          <section className="space-y-4">
            <h2 className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold uppercase tracking-wide text-white">
              Phần II. Câu trắc nghiệm đúng sai
            </h2>
            {questions.part2.map((q, idx) => {
              const currentArr = answers.part2?.[q.id] || [null, null, null, null];
              return (
                <div key={q.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="mb-3 text-sm sm:text-base">
                    <span className="mr-2 font-bold text-indigo-700">Câu {idx + 1}.</span>
                    <MathText text={q.question} />
                  </div>
                  <div className="space-y-2.5">
                    {(['a', 'b', 'c', 'd'] as const).map((lbl, sIdx) => (
                      <div
                        key={lbl}
                        className="flex flex-col justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/70 p-3 sm:flex-row sm:items-center"
                      >
                        <div className="text-sm">
                          <span className="mr-1.5 font-bold text-slate-800">{lbl})</span>
                          <MathText text={q.statements[sIdx]} />
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const next = [...currentArr];
                              next[sIdx] = true;
                              setAnswers((prev) => ({
                                ...prev,
                                part2: { ...prev.part2, [q.id]: next },
                              }));
                            }}
                            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold ${
                              currentArr[sIdx] === true
                                ? 'bg-emerald-600 text-white'
                                : 'border border-slate-300 bg-white text-slate-700'
                            }`}
                          >
                            Đúng
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const next = [...currentArr];
                              next[sIdx] = false;
                              setAnswers((prev) => ({
                                ...prev,
                                part2: { ...prev.part2, [q.id]: next },
                              }));
                            }}
                            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold ${
                              currentArr[sIdx] === false
                                ? 'bg-rose-600 text-white'
                                : 'border border-slate-300 bg-white text-slate-700'
                            }`}
                          >
                            Sai
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {questions.part3?.length > 0 && (
          <section className="space-y-4">
            <h2 className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold uppercase tracking-wide text-white">
              Phần III. Câu trắc nghiệm trả lời ngắn
            </h2>
            {questions.part3.map((q, idx) => (
              <div key={q.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="mb-3 text-sm sm:text-base">
                  <span className="mr-2 font-bold text-indigo-700">Câu {idx + 1}.</span>
                  <MathText text={q.question} />
                </div>
                <div className="flex items-center gap-3">
                  <label className="text-sm font-medium text-slate-700">Đáp số:</label>
                  <input
                    type="text"
                    value={answers.part3?.[q.id] || ''}
                    onChange={(e) =>
                      setAnswers((prev) => ({
                        ...prev,
                        part3: { ...prev.part3, [q.id]: e.target.value },
                      }))
                    }
                    placeholder="Nhập kết quả số (VD: 12.5 hoặc -4)"
                    className="w-full max-w-xs rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold"
                  />
                </div>
              </div>
            ))}
          </section>
        )}
      </div>
    </div>
  );
}
