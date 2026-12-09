import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { sql } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Bạn không có quyền truy cập chức năng này.' }, { status: 403 });
  }

  const teachers = await sql`
    SELECT id, email, full_name, role, created_at
    FROM teachers
    ORDER BY created_at ASC
  `;
  return NextResponse.json({ teachers });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Chỉ Quản trị viên mới được tạo tài khoản đồng nghiệp.' }, { status: 403 });
  }

  try {
    const { email, fullName, password, role } = await req.json();
    if (!email || !fullName || !password) {
      return NextResponse.json({ error: 'Vui lòng điền đầy đủ thông tin giáo viên.' }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: 'Mật khẩu tối thiểu 6 ký tự.' }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const validRole = role === 'admin' ? 'admin' : 'teacher';

    const inserted = await sql`
      INSERT INTO teachers (email, password_hash, full_name, role)
      VALUES (${email.trim().toLowerCase()}, ${passwordHash}, ${fullName.trim()}, ${validRole})
      RETURNING id, email, full_name, role, created_at
    `;

    return NextResponse.json({ teacher: inserted[0] });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.includes('unique')) {
      return NextResponse.json({ error: 'Email giáo viên đã tồn tại trong hệ thống.' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Lỗi khi tạo tài khoản giáo viên.' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Không có quyền thực hiện.' }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id || id === user.id) {
    return NextResponse.json({ error: 'Không thể tự xóa tài khoản đang đăng nhập.' }, { status: 400 });
  }

  await sql`DELETE FROM teachers WHERE id = ${id}`;
  return NextResponse.json({ success: true });
}
