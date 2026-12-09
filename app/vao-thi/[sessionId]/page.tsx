'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import ExamRunner from '@/components/ExamRunner';

export default function ExamSessionPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const sessionId = params.sessionId as string;
  const isPublicMock = searchParams.get('mode') === 'public';

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [sessionData, setSessionData] = useState<any>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    const raw = sessionStorage.getItem(`exam_session_${sessionId}`);
    if (raw) {
      setSessionData(JSON.parse(raw));
    } else {
      setMissing(true);
    }
  }, [sessionId]);

  if (missing) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4 text-center">
        <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Không tìm thấy dữ liệu phiên thi</h2>
          <p className="mt-2 text-sm text-slate-600">
            Vui lòng quay lại trang vào thi và chọn đúng tên của bạn để tiếp tục phiên làm bài.
          </p>
          <a
            href={isPublicMock ? '/thi-thu' : '/vao-thi'}
            className="mt-4 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
          >
            Quay lại
          </a>
        </div>
      </div>
    );
  }

  if (!sessionData) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">
        Đang tải đề thi...
      </div>
    );
  }

  return (
    <ExamRunner
      attemptId={sessionData.attemptId}
      title={sessionData.title}
      startedAt={sessionData.startedAt}
      durationMinutes={sessionData.durationMinutes}
      questions={sessionData.questions}
      backHref={isPublicMock ? '/thi-thu' : '/vao-thi'}
    />
  );
}
