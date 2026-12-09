import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function GET() {
  const user = await getSessionUser();

  try {
    if (user) {
      const materials = await sql`
        SELECT 
          m.id, m.teacher_id, m.title, m.description, m.category,
          m.file_name, m.file_type, m.visibility, m.created_at,
          t.full_name AS author_name
        FROM materials m
        JOIN teachers t ON m.teacher_id = t.id
        WHERE m.teacher_id = ${user.id} OR m.visibility IN ('teachers', 'public')
        ORDER BY m.created_at DESC
      `;
      return NextResponse.json({ materials, currentUserId: user.id });
    } else {
      const materials = await sql`
        SELECT 
          m.id, m.title, m.description, m.category,
          m.file_name, m.file_type, m.visibility, m.created_at,
          t.full_name AS author_name
        FROM materials m
        JOIN teachers t ON m.teacher_id = t.id
        WHERE m.visibility = 'public'
        ORDER BY m.created_at DESC
      `;
      return NextResponse.json({ materials, currentUserId: null });
    }
  } catch {
    return NextResponse.json({ error: 'Không thể tải kho học liệu.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Vui lòng đăng nhập để tải học liệu lên.' }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const title = (formData.get('title') as string) || '';
    const description = (formData.get('description') as string) || '';
    const category = (formData.get('category') as string) || 'Chuyên đề Toán 12';
    const visibility = (formData.get('visibility') as string) || 'private';

    if (!file || !title.trim()) {
      return NextResponse.json({ error: 'Vui lòng nhập tiêu đề và chọn tệp đính kèm.' }, { status: 400 });
    }

    if (file.size > 4 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'Dung lượng tệp tối đa là 4MB. Vui lòng nén nhỏ tệp trước khi tải lên.' },
        { status: 400 }
      );
    }

    const validVisibility = ['private', 'teachers', 'public'].includes(visibility) ? visibility : 'private';
    const buffer = Buffer.from(await file.arrayBuffer());
    const base64Data = buffer.toString('base64');

    const inserted = await sql`
      INSERT INTO materials (teacher_id, title, description, category, file_name, file_type, file_data, visibility)
      VALUES (
        ${user.id},
        ${title.trim()},
        ${description.trim()},
        ${category.trim()},
        ${file.name},
        ${file.type || 'application/octet-stream'},
        ${base64Data},
        ${validVisibility}
      )
      RETURNING id, title, description, category, file_name, file_type, visibility, created_at
    `;

    return NextResponse.json({ material: inserted[0] });
  } catch {
    return NextResponse.json({ error: 'Lỗi khi tải học liệu lên hệ thống.' }, { status: 500 });
  }
}
