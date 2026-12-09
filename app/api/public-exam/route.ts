import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET() {
  try {
    const exams = await sql`
      SELECT 
        e.id, e.title, e.description, e.duration_minutes, e.created_at,
        t.full_name AS author_name,
        COUNT(att.id) FILTER (WHERE att.submitted_at IS NOT NULL)::int AS participant_count
      FROM exams e
      JOIN teachers t ON e.teacher_id = t.id
      LEFT JOIN attempts att ON att.exam_id = e.id AND att.assignment_id IS NULL
      WHERE e.is_public_mock = TRUE
      GROUP BY e.id, t.full_name
      ORDER BY e.created_at DESC
    `;

    const leaderboard = await sql`
      SELECT 
        att.id, att.exam_id, att.guest_name, att.guest_school, att.score, att.submitted_at,
        EXTRACT(EPOCH FROM (att.submitted_at - att.started_at))::int AS duration_seconds,
        e.title AS exam_title
      FROM attempts att
      JOIN exams e ON att.exam_id = e.id
      WHERE att.assignment_id IS NULL
        AND att.submitted_at IS NOT NULL
        AND e.is_public_mock = TRUE
      ORDER BY att.score DESC, duration_seconds ASC
      LIMIT 50
    `;

    return NextResponse.json({ exams, leaderboard });
  } catch {
    return NextResponse.json({ error: 'Lỗi tải danh sách thi thử công khai.' }, { status: 500 });
  }
}
