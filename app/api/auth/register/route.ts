import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { sql } from '@/lib/db';
import { createSessionCookie } from '@/lib/auth';

export async function GET() {
  try {
    const countRows = await sql`SELECT COUNT(*)::int AS total FROM teachers`;
    const isFirstSetup = (countRows[0]?.total || 0) === 0;
    return NextResponse.json({ canRegister: isFirstSetup });
  } catch {
    return NextResponse.json({ error: 'Lỗi kết nối cơ sở dữ liệu.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { email, password, fullName } = await req.json();

    if (!email || !password || !fullName) {
      return NextResponse.json(
        { error: 'Vui lòng nhập đầy đủ họ tên, email và mật khẩu.' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Mật khẩu phải có ít nhất 6 ký tự.' },
        { status: 400 }
      );
    }

    const countRows = await sql`SELECT COUNT(*)::int AS total FROM teachers`;
    const totalTeachers = countRows[0]?.total || 0;

    if (totalTeachers > 0) {
      return NextResponse.json(
        { error: 'Hệ thống đã khóa đăng ký tự do. Vui lòng liên hệ Quản trị viên để được cấp tài khoản.' },
        { status: 403 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const normalizedEmail = email.trim().toLowerCase();

    const inserted = await sql`
      INSERT INTO teachers (email, password_hash, full_name, role)
      VALUES (${normalizedEmail}, ${passwordHash}, ${fullName.trim()}, 'admin')
      RETURNING id, email, full_name, role
    `;

    const admin = inserted[0];
    await createSessionCookie({
      id: admin.id,
      email: admin.email,
      fullName: admin.full_name,
      role: 'admin',
    });

    return NextResponse.json({
      message: 'Khởi tạo tài khoản Quản trị viên thành công!',
      user: { id: admin.id, email: admin.email, fullName: admin.full_name, role: 'admin' },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.includes('unique')) {
      return NextResponse.json({ error: 'Email này đã được sử dụng.' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Không thể tạo tài khoản. Vui lòng thử lại.' }, { status: 500 });
  }
}
