import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { gradeExam, ExamQuestions, StudentAnswers } from '@/lib/grading';

export async function POST(req: Request) {
  try {
    const { attemptId, answers } = await req.json();
    if (!attemptId) {
      return NextResponse.json({ error: 'Thiếu mã phiên làm bài.' }, { status: 400 });
    }

    const rows = await sql`
      SELECT att.*, e.questions, e.title AS exam_title
      FROM attempts att
      JOIN exams e ON att.exam_id = e.id
      WHERE att.id = ${attemptId}
      LIMIT 1
    `;
    const attempt = rows[0];
    if (!attempt) {
      return NextResponse.json({ error: 'Phiên làm bài không tồn tại.' }, { status: 404 });
    }

    if (attempt.submitted_at) {
      return NextResponse.json({
        score: Number(attempt.score),
        details: attempt.detail_result,
        submittedAt: attempt.submitted_at,
      });
    }

    const graded = gradeExam(
      attempt.questions as ExamQuestions,
      (answers || {}) as StudentAnswers
    );

    const updated = await sql`
      UPDATE attempts
      SET
        submitted_at = NOW(),
        answers = ${JSON.stringify(answers || {})}::jsonb,
        score = ${graded.score},
        detail_result = ${JSON.stringify(graded.details)}::jsonb
      WHERE id = ${attemptId}
      RETURNING submitted_at
    `;

    return NextResponse.json({
      score: graded.score,
      details: graded.details,
      submittedAt: updated[0].submitted_at,
    });
  } catch {
    return NextResponse.json({ error: 'Lỗi hệ thống khi chấm bài.' }, { status: 500 });
  }
}
