import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const { pinCode } = await req.json();
    if (!pinCode || !/^\d{4,6}$/.test(pinCode.trim())) {
      return NextResponse.json({ error: 'Vui lòng nhập mã PIN hợp lệ (4 đến 6 chữ số).' }, { status: 400 });
    }

    const classRows = await sql`
      SELECT id, name, pin_code FROM classes WHERE pin_code = ${pinCode.trim()} LIMIT 1
    `;
    const classInfo = classRows[0];
    if (!classInfo) {
      return NextResponse.json({ error: 'Không tìm thấy lớp học nào có mã PIN này.' }, { status: 404 });
    }

    const students = await sql`
      SELECT id, student_code, full_name
      FROM students
      WHERE class_id = ${classInfo.id}
      ORDER BY full_name ASC
    `;

    const assignments = await sql`
      SELECT id, title, duration_minutes, open_at, close_at, max_attempts
      FROM assignments
      WHERE class_id = ${classInfo.id}
      ORDER BY created_at DESC
    `;

    return NextResponse.json({ classInfo, students, assignments });
  } catch {
    return NextResponse.json({ error: 'Lỗi kiểm tra mã PIN lớp học.' }, { status: 500 });
  }
}
