import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Chưa đăng nhập.' }, { status: 401 });
  }

  const rows = await sql`SELECT gemini_api_key FROM teachers WHERE id = ${user.id} LIMIT 1`;
  const personalKey = rows[0]?.gemini_api_key || '';
  const hasSystemKey = Boolean(process.env.GEMINI_API_KEY);

  return NextResponse.json({
    hasPersonalKey: Boolean(personalKey),
    maskedKey: personalKey ? `${personalKey.slice(0, 6)}...${personalKey.slice(-4)}` : '',
    hasSystemKey,
  });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Chưa đăng nhập.' }, { status: 401 });
  }

  const { geminiApiKey } = await req.json();
  const cleanKey = (geminiApiKey || '').trim();

  await sql`
    UPDATE teachers
    SET gemini_api_key = ${cleanKey || null}
    WHERE id = ${user.id}
  `;

  return NextResponse.json({
    message: cleanKey ? 'Đã lưu khóa Gemini API cá nhân.' : 'Đã xóa khóa cá nhân (dùng khóa mặc định nếu có).',
  });
}
