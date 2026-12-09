import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Chưa đăng nhập.' }, { status: 401 });

  const results = await sql`
    SELECT 
      s.id AS student_id,
      s.student_code,
      s.full_name,
      MAX(att.score) AS highest_score,
      COUNT(att.id) FILTER (WHERE att.submitted_at IS NOT NULL)::int AS attempts_used,
      MAX(att.submitted_at) AS last_submitted_at
    FROM assignments a
    JOIN students s ON s.class_id = a.class_id
    LEFT JOIN attempts att ON att.assignment_id = a.id AND att.student_id = s.id
    WHERE a.id = ${params.id} AND a.teacher_id = ${user.id}
    GROUP BY s.id, s.student_code, s.full_name
    ORDER BY highest_score DESC NULLS LAST, s.full_name ASC
  `;

  return NextResponse.json({ results });
}
