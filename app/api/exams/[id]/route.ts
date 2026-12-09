import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Vui lòng đăng nhập.' }, { status: 401 });
  }

  const rows = await sql`SELECT teacher_id FROM exams WHERE id = ${params.id} LIMIT 1`;
  if (!rows[0]) {
    return NextResponse.json({ error: 'Không tìm thấy đề thi.' }, { status: 404 });
  }
  if (rows[0].teacher_id !== user.id) {
    return NextResponse.json(
      { error: 'Bạn không thể sửa đề gốc của đồng nghiệp. Hãy dùng chức năng "Sao chép" về kho của bạn.' },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const updated = await sql`
      UPDATE exams
      SET
        title = ${body.title.trim()},
        description = ${body.description || ''},
        duration_minutes = ${Number(body.duration_minutes) || 90},
        is_shared = ${Boolean(body.is_shared)},
        is_public_mock = ${Boolean(body.is_public_mock)},
        questions = ${JSON.stringify(body.questions)}::jsonb,
        updated_at = NOW()
      WHERE id = ${params.id}
      RETURNING *
    `;
    return NextResponse.json({ exam: updated[0] });
  } catch {
    return NextResponse.json({ error: 'Lỗi cập nhật đề thi.' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Vui lòng đăng nhập.' }, { status: 401 });
  }

  const rows = await sql`SELECT teacher_id FROM exams WHERE id = ${params.id} LIMIT 1`;
  if (!rows[0]) {
    return NextResponse.json({ error: 'Không tìm thấy đề thi.' }, { status: 404 });
  }
  if (rows[0].teacher_id !== user.id) {
    return NextResponse.json({ error: 'Bạn chỉ có thể xóa đề do chính mình tạo.' }, { status: 403 });
  }

  await sql`DELETE FROM exams WHERE id = ${params.id}`;
  return NextResponse.json({ success: true });
}
