import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Vui lòng đăng nhập.' }, { status: 401 });
  }

  const assignments = await sql`
    SELECT 
      a.id, a.title, a.duration_minutes, a.open_at, a.close_at, a.max_attempts, a.created_at,
      e.title AS exam_title,
      c.name AS class_name,
      c.pin_code AS class_pin,
      COUNT(att.id) FILTER (WHERE att.submitted_at IS NOT NULL)::int AS submitted_count
    FROM assignments a
    JOIN exams e ON a.exam_id = e.id
    JOIN classes c ON a.class_id = c.id
    LEFT JOIN attempts att ON att.assignment_id = a.id
    WHERE a.teacher_id = ${user.id}
    GROUP BY a.id, e.title, c.name, c.pin_code
    ORDER BY a.created_at DESC
  `;

  return NextResponse.json({ assignments });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Vui lòng đăng nhập.' }, { status: 401 });
  }

  try {
    const { examId, classId, title, durationMinutes, openAt, closeAt, maxAttempts } = await req.json();

    if (!examId || !classId || !title) {
      return NextResponse.json({ error: 'Vui lòng chọn đề thi, lớp học và nhập tên đợt thi.' }, { status: 400 });
    }

    const inserted = await sql`
      INSERT INTO assignments (exam_id, class_id, teacher_id, title, duration_minutes, open_at, close_at, max_attempts)
      VALUES (
        ${examId},
        ${classId},
        ${user.id},
        ${title.trim()},
        ${Number(durationMinutes) || 90},
        ${openAt ? new Date(openAt).toISOString() : null},
        ${closeAt ? new Date(closeAt).toISOString() : null},
        ${Math.max(1, Number(maxAttempts) || 1)}
      )
      RETURNING *
    `;

    return NextResponse.json({ assignment: inserted[0] });
  } catch {
    return NextResponse.json({ error: 'Không thể giao đề cho lớp.' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Chưa đăng nhập.' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Thiếu ID đợt giao đề.' }, { status: 400 });

  await sql`DELETE FROM assignments WHERE id = ${id} AND teacher_id = ${user.id}`;
  return NextResponse.json({ success: true });
}
