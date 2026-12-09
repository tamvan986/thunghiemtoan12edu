import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Vui lòng đăng nhập.' }, { status: 401 });
  }

  const exams = await sql`
    SELECT 
      e.id, e.teacher_id, e.title, e.description, e.duration_minutes,
      e.is_shared, e.is_public_mock, e.questions, e.created_at, e.updated_at,
      t.full_name AS author_name
    FROM exams e
    JOIN teachers t ON e.teacher_id = t.id
    WHERE e.teacher_id = ${user.id} OR e.is_shared = TRUE
    ORDER BY e.updated_at DESC
  `;

  return NextResponse.json({ exams, currentUserId: user.id });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Vui lòng đăng nhập.' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const {
      title,
      description = '',
      duration_minutes = 90,
      is_shared = false,
      is_public_mock = false,
      questions = { part1: [], part2: [], part3: [] },
    } = body;

    if (!title || !title.trim()) {
      return NextResponse.json({ error: 'Vui lòng nhập tên đề thi.' }, { status: 400 });
    }

    const inserted = await sql`
      INSERT INTO exams (teacher_id, title, description, duration_minutes, is_shared, is_public_mock, questions)
      VALUES (
        ${user.id},
        ${title.trim()},
        ${description},
        ${Number(duration_minutes) || 90},
        ${Boolean(is_shared)},
        ${Boolean(is_public_mock)},
        ${JSON.stringify(questions)}::jsonb
      )
      RETURNING *
    `;

    return NextResponse.json({ exam: inserted[0] });
  } catch {
    return NextResponse.json({ error: 'Lỗi khi lưu đề thi mới.' }, { status: 500 });
  }
}
