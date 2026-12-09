import { NextResponse } from 'next/server';
import mammoth from 'mammoth';
import { getSessionUser } from '@/lib/auth';
import { getGeminiClient, EXAM_JSON_SCHEMA_PROMPT } from '@/lib/gemini';

function extractJsonFromText(raw: string) {
  const cleaned = raw
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Vui lòng đăng nhập.' }, { status: 401 });
  }

  try {
    const contentType = req.headers.get('content-type') || '';
    const { ai, model } = await getGeminiClient(user.id);

    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      const file = formData.get('file') as File | null;
      if (!file) {
        return NextResponse.json({ error: 'Vui lòng chọn file Word (.docx) hoặc PDF.' }, { status: 400 });
      }

      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const fileName = file.name.toLowerCase();

      if (fileName.endsWith('.docx')) {
        const result = await mammoth.extractRawText({ buffer });
        const docText = result.value;

        const response = await ai.models.generateContent({
          model,
          contents: [
            EXAM_JSON_SCHEMA_PROMPT,
            `Hãy bóc tách toàn bộ câu hỏi, đáp án và lời giải (nếu có) từ nội dung đề thi Toán 12 dưới đây sang đúng định dạng JSON:\n\n${docText}`,
          ],
        });

        const parsed = extractJsonFromText(response.text || '{}');
        return NextResponse.json({ questions: parsed });
      } else if (fileName.endsWith('.pdf')) {
        const base64Pdf = buffer.toString('base64');
        const response = await ai.models.generateContent({
          model,
          contents: [
            {
              inlineData: {
                mimeType: 'application/pdf',
                data: base64Pdf,
              },
            },
            EXAM_JSON_SCHEMA_PROMPT + '\nHãy bóc tách toàn bộ đề thi Toán 12 trong file PDF này sang định dạng JSON.',
          ],
        });

        const parsed = extractJsonFromText(response.text || '{}');
        return NextResponse.json({ questions: parsed });
      } else {
        return NextResponse.json({ error: 'Chỉ hỗ trợ file định dạng .docx hoặc .pdf.' }, { status: 400 });
      }
    }

    const body = await req.json();
    const { mode, sourceQuestions, topicPrompt } = body;

    let prompt = '';
    if (mode === 'similar' && sourceQuestions) {
      prompt = `${EXAM_JSON_SCHEMA_PROMPT}\nDựa trên đề thi mẫu sau, hãy tạo một đề thi tương tự hoàn toàn mới (thay đổi số liệu, hàm số, ngữ cảnh nhưng giữ nguyên cấu trúc số câu và mức độ nhận thức của từng phần):\n${JSON.stringify(sourceQuestions)}`;
    } else {
      prompt = `${EXAM_JSON_SCHEMA_PROMPT}\nHãy biên soạn một đề kiểm tra Toán lớp 12 theo yêu cầu sau: ${topicPrompt || 'Tổng hợp kiến thức Toán 12 chuẩn cấu trúc Bộ GD&ĐT (gồm 12 câu trắc nghiệm, 4 câu đúng/sai, 6 câu trả lời ngắn)'}.`;
    }

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });

    const parsed = extractJsonFromText(response.text || '{}');
    return NextResponse.json({ questions: parsed });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Lỗi xử lý AI Gemini.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
