import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const user = await getSessionUser();

  const rows = await sql`
    SELECT teacher_id, file_name, file_type, file_data, visibility
    FROM materials
    WHERE id = ${params.id}
    LIMIT 1
  `;
  const item = rows[0];
  if (!item) {
    return NextResponse.json({ error: 'Không tìm thấy học liệu.' }, { status: 404 });
  }

  const canAccess =
    item.visibility === 'public' ||
    (user && (item.visibility === 'teachers' || item.teacher_id === user.id));

  if (!canAccess) {
    return NextResponse.json({ error: 'Bạn không có quyền tải học liệu này.' }, { status: 403 });
  }

  const fileBuffer = Buffer.from(item.file_data, 'base64');
  return new NextResponse(fileBuffer, {
    headers: {
      'Content-Type': item.file_type,
      'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(item.file_name)}`,
    },
  });
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Chưa đăng nhập.' }, { status: 401 });

  await sql`DELETE FROM materials WHERE id = ${params.id} AND teacher_id = ${user.id}`;
  return NextResponse.json({ success: true });
}
