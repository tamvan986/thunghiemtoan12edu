import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Vui lòng đăng nhập.' }, { status: 401 });
  }

  const students = await sql`
    SELECT id, student_code, full_name, created_at
    FROM students
    WHERE class_id = ${params.id}
    ORDER BY full_name ASC
  `;
  return NextResponse.json({ students });
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Vui lòng đăng nhập.' }, { status: 401 });
  }

  const owner = await sql`
    SELECT id FROM classes WHERE id = ${params.id} AND teacher_id = ${user.id} LIMIT 1
  `;
  if (!owner[0]) {
    return NextResponse.json({ error: 'Không tìm thấy lớp học của bạn.' }, { status: 404 });
  }

  try {
    const body = await req.json();
    const list: { fullName: string; studentCode?: string }[] = Array.isArray(body.students)
      ? body.students
      : [{ fullName: body.fullName, studentCode: body.studentCode || '' }];

    const validList = list.filter((s) => s.fullName && s.fullName.trim().length > 0);
    if (validList.length === 0) {
      return NextResponse.json({ error: 'Danh sách học sinh không hợp lệ.' }, { status: 400 });
    }

    for (const st of validList) {
      await sql`
        INSERT INTO students (class_id, student_code, full_name)
        VALUES (${params.id}, ${(st.studentCode || '').trim()}, ${st.fullName.trim()})
      `;
    }

    return NextResponse.json({ addedCount: validList.length });
  } catch {
    return NextResponse.json({ error: 'Lỗi khi thêm danh sách học sinh.' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Vui lòng đăng nhập.' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const studentId = searchParams.get('studentId');
  if (!studentId) return NextResponse.json({ error: 'Thiếu ID học sinh.' }, { status: 400 });

  await sql`
    DELETE FROM students
    WHERE id = ${studentId}
      AND class_id IN (SELECT id FROM classes WHERE id = ${params.id} AND teacher_id = ${user.id})
  `;
  return NextResponse.json({ success: true });
}
