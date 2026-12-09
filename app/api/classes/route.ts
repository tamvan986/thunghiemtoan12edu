import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Vui lòng đăng nhập.' }, { status: 401 });
  }

  const classes = await sql`
    SELECT 
      c.id, c.name, c.pin_code, c.created_at,
      COUNT(s.id)::int AS student_count
    FROM classes c
    LEFT JOIN students s ON s.class_id = c.id
    WHERE c.teacher_id = ${user.id}
    GROUP BY c.id
    ORDER BY c.created_at DESC
  `;

  return NextResponse.json({ classes });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Vui lòng đăng nhập.' }, { status: 401 });
  }

  try {
    const { name, pinCode } = await req.json();
    if (!name || !name.trim()) {
      return NextResponse.json({ error: 'Vui lòng nhập tên lớp (VD: 12A1).' }, { status: 400 });
    }
    if (!/^\d{4,6}$/.test(pinCode)) {
      return NextResponse.json({ error: 'Mã PIN phải gồm 4 đến 6 chữ số.' }, { status: 400 });
    }

    const inserted = await sql`
      INSERT INTO classes (teacher_id, name, pin_code)
      VALUES (${user.id}, ${name.trim()}, ${pinCode})
      RETURNING id, name, pin_code, created_at
    `;

    return NextResponse.json({ classItem: { ...inserted[0], student_count: 0 } });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.includes('unique')) {
      return NextResponse.json(
        { error: 'Mã PIN này đã được lớp khác sử dụng. Vui lòng chọn mã PIN khác.' },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: 'Lỗi tạo lớp học.' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Vui lòng đăng nhập.' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Thiếu ID lớp.' }, { status: 400 });

  await sql`DELETE FROM classes WHERE id = ${id} AND teacher_id = ${user.id}`;
  return NextResponse.json({ success: true });
}
