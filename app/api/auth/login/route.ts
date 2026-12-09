import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { sql } from '@/lib/db';
import { createSessionCookie } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Vui lòng nhập email và mật khẩu.' }, { status: 400 });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const rows = await sql`
      SELECT id, email, password_hash, full_name, role
      FROM teachers
      WHERE email = ${normalizedEmail}
      LIMIT 1
    `;

    const teacher = rows[0];
    if (!teacher) {
      return NextResponse.json({ error: 'Email hoặc mật khẩu không chính xác.' }, { status: 401 });
    }

    const isValid = await bcrypt.compare(password, teacher.password_hash);
    if (!isValid) {
      return NextResponse.json({ error: 'Email hoặc mật khẩu không chính xác.' }, { status: 401 });
    }

    await createSessionCookie({
      id: teacher.id,
      email: teacher.email,
      fullName: teacher.full_name,
      role: teacher.role,
    });

    return NextResponse.json({
      user: {
        id: teacher.id,
        email: teacher.email,
        fullName: teacher.full_name,
        role: teacher.role,
      },
    });
  } catch {
    return NextResponse.json({ error: 'Lỗi đăng nhập hệ thống.' }, { status: 500 });
  }
}
