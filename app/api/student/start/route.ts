import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { sanitizeExamForStudent, ExamQuestions } from '@/lib/grading';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const assignmentId = searchParams.get('assignmentId');
  const studentId = searchParams.get('studentId');

  if (!assignmentId || !studentId) {
    return NextResponse.json({ error: 'Thiếu thông tin học sinh hoặc bài thi.' }, { status: 400 });
  }

  const attempts = await sql`
    SELECT id, started_at, submitted_at, score
    FROM attempts
    WHERE assignment_id = ${assignmentId} AND student_id = ${studentId}
    ORDER BY started_at DESC
  `;

  return NextResponse.json({ attempts });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { assignmentId, studentId, examId, guestName, guestSchool } = body;

    if (!assignmentId && examId) {
      if (!guestName || !guestName.trim()) {
        return NextResponse.json({ error: 'Vui lòng nhập họ tên để tham gia thi thử.' }, { status: 400 });
      }
      const examRows = await sql`
        SELECT id, title, duration_minutes, questions
        FROM exams
        WHERE id = ${examId} AND is_public_mock = TRUE
        LIMIT 1
      `;
      const exam = examRows[0];
      if (!exam) {
        return NextResponse.json({ error: 'Đề thi thử không tồn tại hoặc đã đóng.' }, { status: 404 });
      }

      const inserted = await sql`
        INSERT INTO attempts (exam_id, guest_name, guest_school, started_at)
        VALUES (${exam.id}, ${guestName.trim()}, ${(guestSchool || '').trim()}, NOW())
        RETURNING id, started_at
      `;

      return NextResponse.json({
        attemptId: inserted[0].id,
        startedAt: inserted[0].started_at,
        durationMinutes: exam.duration_minutes,
        title: exam.title,
        questions: sanitizeExamForStudent(exam.questions as ExamQuestions),
      });
    }

    if (!assignmentId || !studentId) {
      return NextResponse.json({ error: 'Thiếu thông tin phòng thi.' }, { status: 400 });
    }

    const assignRows = await sql`
      SELECT a.*, e.questions
      FROM assignments a
      JOIN exams e ON a.exam_id = e.id
      WHERE a.id = ${assignmentId}
      LIMIT 1
    `;
    const assignment = assignRows[0];
    if (!assignment) {
      return NextResponse.json({ error: 'Không tìm thấy bài thi được giao.' }, { status: 404 });
    }

    const now = new Date();
    if (assignment.open_at && now < new Date(assignment.open_at)) {
      return NextResponse.json({ error: 'Chưa đến giờ mở đề thi này.' }, { status: 403 });
    }
    if (assignment.close_at && now > new Date(assignment.close_at)) {
      return NextResponse.json({ error: 'Đã hết thời hạn nộp bài của phòng thi này.' }, { status: 403 });
    }

    const prevAttempts = await sql`
      SELECT id, started_at, submitted_at
      FROM attempts
      WHERE assignment_id = ${assignmentId} AND student_id = ${studentId}
      ORDER BY started_at DESC
    `;

    const activeAttempt = prevAttempts.find((a) => !a.submitted_at);
    if (activeAttempt) {
      const elapsedSec = (now.getTime() - new Date(activeAttempt.started_at).getTime()) / 1000;
      if (elapsedSec < assignment.duration_minutes * 60) {
        return NextResponse.json({
          attemptId: activeAttempt.id,
          startedAt: activeAttempt.started_at,
          durationMinutes: assignment.duration_minutes,
          title: assignment.title,
          questions: sanitizeExamForStudent(assignment.questions as ExamQuestions),
        });
      }
    }

    if (prevAttempts.length >= assignment.max_attempts) {
      return NextResponse.json(
        { error: `Bạn đã dùng hết ${assignment.max_attempts} lượt làm bài cho phép.` },
        { status: 403 }
      );
    }

    const inserted = await sql`
      INSERT INTO attempts (assignment_id, exam_id, student_id, started_at)
      VALUES (${assignment.id}, ${assignment.exam_id}, ${studentId}, NOW())
      RETURNING id, started_at
    `;

    return NextResponse.json({
      attemptId: inserted[0].id,
      startedAt: inserted[0].started_at,
      durationMinutes: assignment.duration_minutes,
      title: assignment.title,
      questions: sanitizeExamForStudent(assignment.questions as ExamQuestions),
    });
  } catch {
    return NextResponse.json({ error: 'Không thể khởi tạo phiên làm bài.' }, { status: 500 });
  }
}
